"use client";

import { useEffect, useState } from "react";
import type { Card } from "@/models";
import { EvidenceCard } from "@/views/cards/EvidenceCard";

interface RefutationEnvelopeOverlayProps {
  /** Name of the player who refuted the suggestion. */
  refuterName: string;
  /** Revealed card for the suggestion author, or null for other players. */
  shownCard: Card | null;
  /** Called once the overlay finishes fading out or is dismissed by click. */
  onDone: () => void;
}

/** Total visible hold duration before starting the fade-out. */
const HOLD_DURATION_MS = 3400;
const FADE_DURATION_MS = 400;

/**
 * Full-screen centered overlay that animates a confidential envelope opening
 * and sliding the refuted card out for ~3 seconds before dismissing itself.
 */
export function RefutationEnvelopeOverlay({
  refuterName,
  shownCard,
  onDone,
}: RefutationEnvelopeOverlayProps) {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadingOut(true), HOLD_DURATION_MS);
    const doneTimer = setTimeout(
      () => onDone(),
      HOLD_DURATION_MS + FADE_DURATION_MS
    );
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onDone}
      className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-black/75 p-6 backdrop-blur-xs transition-opacity duration-400 ${
        fadingOut ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Caption above the envelope */}
      <div className="mb-36 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-400">
          Refutação Confidencial
        </p>
        <h3 className="mt-1 text-lg font-bold text-zinc-50 sm:text-xl">
          {shownCard
            ? `${refuterName} mostrou uma carta para você`
            : `${refuterName} refutou o palpite em segredo`}
        </h3>
      </div>

      {/* 3D Envelope + Rising Card */}
      <div
        className="animate-envelope-enter relative h-44 w-64 sm:h-48 sm:w-72"
        style={{ perspective: "1000px" }}
      >
        {/* Envelope inner back wall */}
        <div className="absolute inset-0 z-0 rounded-xl border border-amber-400/35 bg-gradient-to-b from-stone-900 to-zinc-950 shadow-2xl" />

        {/* Rising card emerging from inside the envelope */}
        <div className="animate-envelope-card absolute inset-x-0 top-0 z-10 flex justify-center">
          <div className="rounded-xl shadow-[0_18px_45px_rgba(0,0,0,0.85)]">
            <EvidenceCard card={shownCard} size="lg" />
          </div>
        </div>

        {/* Envelope front pocket (covers lower portion of the rising card) */}
        <div
          className="pointer-events-none absolute inset-0 z-20 rounded-xl border border-amber-400/40 bg-gradient-to-br from-stone-800 via-stone-900 to-zinc-950 shadow-inner"
          style={{
            clipPath: "polygon(0 28%, 50% 62%, 100% 28%, 100% 100%, 0 100%)",
          }}
        />

        {/* Subtle brass seal centered on the envelope pocket */}
        <div className="pointer-events-none absolute bottom-5 left-1/2 z-20 -translate-x-1/2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/60 bg-amber-500/20 font-serif text-sm font-bold text-amber-200 shadow-lg backdrop-blur-xs">
            E
          </span>
        </div>

        {/* Top triangular flap that swings open in 3D */}
        <div
          className="animate-envelope-flap pointer-events-none absolute inset-x-0 top-0 h-28 rounded-t-xl border-t border-amber-400/50 bg-gradient-to-b from-stone-700 to-stone-900 shadow-lg"
          style={{
            clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          }}
        />
      </div>

      <p className="mt-8 text-[11px] text-zinc-400">
        Clique em qualquer lugar para fechar
      </p>
    </div>
  );
}
