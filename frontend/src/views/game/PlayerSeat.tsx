"use client";

import type { GameStatePlayer } from "@/models";

interface PlayerSeatProps {
  player: GameStatePlayer;
  /** Exact number of cards held in hand. */
  cardCount: number;
  isMe?: boolean;
  isTurn?: boolean;
  isResponding?: boolean;
  isWinner?: boolean;
  /** Mirrors layout for right-side table seats so portraits face inward. */
  align?: "left" | "right";
}

/**
 * Table seat HUD showing a player's Disco Elysium detective portrait, name,
 * turn/status badge, and a fan of face-down cards.
 */
export function PlayerSeat({
  player,
  cardCount,
  isMe = false,
  isTurn = false,
  isResponding = false,
  isWinner = false,
  align = "left",
}: PlayerSeatProps) {
  const isRight = align === "right";
  const fanCount = Math.max(cardCount, 0);
  const mid = (fanCount - 1) / 2;
  const overlapPx = fanCount > 6 ? -17 : -14;
  const angleStep = fanCount > 6 ? 5 : 7;
  const curveStep = fanCount > 6 ? 1.5 : 2;
  const avatarUrl = `/detectives/${player.detective.slug}.jpg`;

  const ringClass = isResponding
    ? "border-sky-400 ring-2 ring-sky-400/40"
    : isWinner
      ? "border-emerald-400 ring-2 ring-emerald-400/40"
      : isTurn
        ? "border-amber-400 ring-2 ring-amber-400/35"
        : "border-amber-400/25";

  return (
    <div
      className={`flex items-center gap-2.5 rounded-2xl border bg-[#14100d]/95 p-2 shadow-xl backdrop-blur-xs transition ${
        isRight ? "flex-row-reverse text-right" : "flex-row text-left"
      } ${ringClass} ${player.isEliminated && !isWinner ? "opacity-55 grayscale" : ""}`}
    >
      {/* Detective portrait */}
      <div
        className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 bg-zinc-900 shadow-md"
        style={{
          borderColor: player.detective.color,
          backgroundImage: `url('${avatarUrl}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        title={`${player.username} • ${player.detective.name}`}
      >
        <span
          className="absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full border border-white shadow"
          style={{ backgroundColor: player.detective.color }}
        />
      </div>

      {/* Name + status + face-down card fan */}
      <div className="min-w-[116px] space-y-1">
        <div
          className={`flex items-center gap-1.5 ${
            isRight ? "justify-end" : "justify-start"
          }`}
        >
          <span
            className={`max-w-[110px] truncate font-serif text-xs font-bold ${
              player.isEliminated && !isWinner
                ? "text-stone-500 line-through"
                : "text-amber-50"
            }`}
          >
            {player.username}
            {isMe && (
              <span className="ml-1 font-sans text-[10px] font-normal text-stone-400">
                (você)
              </span>
            )}
          </span>

          {isResponding && (
            <span className="shrink-0 animate-pulse rounded bg-sky-400 px-1.5 py-0.5 text-[9px] font-bold uppercase text-zinc-950">
              Refuta
            </span>
          )}
          {!isResponding && isTurn && !isWinner && (
            <span className="shrink-0 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-bold uppercase text-stone-950">
              Vez
            </span>
          )}
          {isWinner && (
            <span className="shrink-0 rounded bg-emerald-400 px-1.5 py-0.5 text-[9px] font-bold uppercase text-zinc-950">
              Venceu
            </span>
          )}
          {player.isEliminated && !isWinner && (
            <span className="shrink-0 rounded bg-red-900/80 px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-200">
              Fora
            </span>
          )}
        </div>

        {/* Miniature face-down card fan */}
        <div
          className={`flex items-center ${
            isRight ? "justify-end" : "justify-start"
          }`}
        >
          <div className="flex items-center pl-1">
            {Array.from({ length: fanCount }, (_, index) => {
              const angle = (index - mid) * angleStep;
              const offsetY = Math.abs(index - mid) * curveStep;
              return (
                <div
                  key={index}
                  className="flex h-10 w-7 shrink-0 items-center justify-center rounded-md border border-amber-400/55 bg-gradient-to-br from-stone-800 via-zinc-900 to-black shadow-md"
                  style={{
                    marginLeft: index === 0 ? "0px" : `${overlapPx}px`,
                    transform: `rotate(${angle}deg) translateY(${offsetY}px)`,
                  }}
                >
                  <span className="font-serif text-[9px] font-bold text-amber-300/80">
                    E
                  </span>
                </div>
              );
            })}
          </div>
          <span className="ml-1.5 rounded-md border border-amber-400/30 bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
            {cardCount}
          </span>
        </div>
      </div>
    </div>
  );
}
