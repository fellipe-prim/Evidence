"use client";

import { useEffect, useState } from "react";

interface DiceRollOverlayProps {
  /** Final 1d6 value returned by the backend (1..6). */
  value: number;
  /** Display name of the player who rolled the die. */
  rollerName: string;
  /** Called once the roll settles and fades out (or is clicked to skip). */
  onDone: () => void;
}

/** Pip positions (0..8 on a 3x3 grid) for each die face 1..6. */
const FACE_PIPS: Record<number, readonly number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

/** 3D transform placing each face onto its side of a 104px cube (half = 52px). */
const FACE_TRANSFORMS: { face: number; transform: string }[] = [
  { face: 1, transform: "rotateY(0deg) translateZ(52px)" },
  { face: 6, transform: "rotateY(180deg) translateZ(52px)" },
  { face: 2, transform: "rotateY(90deg) translateZ(52px)" },
  { face: 5, transform: "rotateY(-90deg) translateZ(52px)" },
  { face: 3, transform: "rotateX(90deg) translateZ(52px)" },
  { face: 4, transform: "rotateX(-90deg) translateZ(52px)" },
];

/** Target cube rotations that orient each face directly toward the camera. */
const TARGET_ROTATION: Record<number, { x: number; y: number }> = {
  1: { x: 0, y: 0 },
  6: { x: 0, y: 180 },
  2: { x: 0, y: -90 },
  5: { x: 0, y: 90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
};

const LAND_MS = 1150;
const HOLD_MS = 2250;
const FADE_MS = 300;

/**
 * Baldur's Gate 3-inspired 3D 1d6 dice roll overlay.
 * Spins a true 6-faced 3D cube across multiple axes, decelerating cleanly
 * onto the exact server roll result with a golden impact ring.
 */
export function DiceRollOverlay({
  value,
  rollerName,
  onDone,
}: DiceRollOverlayProps) {
  const [rolling, setRolling] = useState(false);
  const [landed, setLanded] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setRolling(true);
    });

    const landTimer = setTimeout(() => setLanded(true), LAND_MS);
    const fadeTimer = setTimeout(() => setFadingOut(true), HOLD_MS);
    const doneTimer = setTimeout(() => onDone(), HOLD_MS + FADE_MS);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(landTimer);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [value, onDone]);

  const target = TARGET_ROTATION[value] ?? TARGET_ROTATION[1];
  const cubeTransform = rolling
    ? `rotateX(${target.x + 720}deg) rotateY(${target.y + 720}deg)`
    : "rotateX(-35deg) rotateY(45deg)";

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={onDone}
      className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(24,18,12,0.82)_0%,rgba(6,5,4,0.92)_72%)] p-6 backdrop-blur-xs transition-opacity duration-300 ${
        fadingOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <p className="mb-8 font-serif text-xs font-bold uppercase tracking-[0.26em] text-amber-300/90 sm:text-sm">
        {rollerName} rolou 1d6
      </p>

      {/* Ornamental BG3-inspired ring + true 3D 6-faced cube */}
      <div className="relative flex h-44 w-44 items-center justify-center">
        {/* Static ornamental brass circle */}
        <div
          className={`pointer-events-none absolute inset-0 rounded-full border transition-all duration-300 ${
            landed
              ? "border-amber-400/70 shadow-[0_0_55px_rgba(212,162,76,0.45)]"
              : "border-amber-400/25 shadow-[0_0_25px_rgba(212,162,76,0.15)]"
          }`}
        />
        <div className="pointer-events-none absolute inset-2.5 rounded-full border border-dashed border-amber-300/20" />

        {/* Expanding golden shockwave on land */}
        {landed && (
          <div className="animate-bg3-ring pointer-events-none absolute inset-0 rounded-full border-2 border-amber-300" />
        )}

        {/* 3D Cube */}
        <div className="dice-scene">
          <div className="dice-cube" style={{ transform: cubeTransform }}>
            {FACE_TRANSFORMS.map(({ face, transform }) => {
              const pips = FACE_PIPS[face];
              const isResultFace = landed && face === value;
              return (
                <div
                  key={face}
                  className={`dice-face grid grid-cols-3 grid-rows-3 place-items-center rounded-xl border-2 p-3.5 shadow-[inset_0_0_18px_rgba(0,0,0,0.65)] ${
                    isResultFace
                      ? "border-amber-300 bg-gradient-to-br from-[#2a2118] via-[#1b1510] to-[#120e0b]"
                      : "border-amber-500/55 bg-gradient-to-br from-[#241d16] via-[#17120e] to-[#0e0b09]"
                  }`}
                  style={{ transform }}
                >
                  {Array.from({ length: 9 }, (_, slot) => {
                    const active = pips.includes(slot);
                    return (
                      <span
                        key={slot}
                        className={`h-3.5 w-3.5 rounded-full ${
                          active
                            ? face === 1
                              ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"
                              : "bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.65)]"
                            : "opacity-0"
                        }`}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Settled result readout */}
      <div className="mt-8 h-9 text-center">
        {landed && (
          <div className="animate-card-pop inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-[#14100d]/95 px-5 py-1.5 shadow-xl">
            <span className="font-serif text-lg font-bold text-amber-300">
              {value}
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
              {value === 1 ? "passo" : "passos"}
            </span>
          </div>
        )}
      </div>

      <p className="mt-3 text-[11px] text-stone-500">
        Clique para pular
      </p>
    </div>
  );
}
