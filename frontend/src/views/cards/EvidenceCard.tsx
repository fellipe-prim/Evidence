"use client";

import { useEffect, useState } from "react";
import { CardType, type Card } from "@/models";

export type EvidenceCardSize = "sm" | "md" | "lg";

interface EvidenceCardProps {
  /** Card data; omit to render only the confidential back face. */
  card?: Card | null;
  /** Visual size preset for hand, panels, or modals. */
  size?: EvidenceCardSize;
  /** Starts face-down and automatically flips to reveal the front after `revealDelayMs`. */
  revealOnMount?: boolean;
  /** Delay in milliseconds before triggering the mount flip animation. */
  revealDelayMs?: number;
  /** Highlights the card as clickable (e.g., eligible for refutation). */
  selectable?: boolean;
  onClick?: () => void;
}

const CATEGORY_META: Record<
  CardType,
  { label: string; badgeClass: string; borderClass: string }
> = {
  [CardType.Suspect]: {
    label: "Suspeito",
    badgeClass: "border-rose-500/40 bg-rose-950/90 text-rose-200",
    borderClass: "border-rose-500/35",
  },
  [CardType.Weapon]: {
    label: "Arma",
    badgeClass: "border-amber-500/40 bg-amber-950/90 text-amber-200",
    borderClass: "border-amber-500/35",
  },
  [CardType.Place]: {
    label: "Local",
    badgeClass: "border-sky-500/40 bg-sky-950/90 text-sky-200",
    borderClass: "border-sky-500/35",
  },
};

const SIZE_CLASSES: Record<EvidenceCardSize, string> = {
  sm: "w-24 aspect-[3/4]",
  md: "w-full aspect-[3/4]",
  lg: "w-36 sm:w-40 aspect-[3/4]",
};

/**
 * Reusable Evidence game card with Disco Elysium-inspired artwork frame,
 * bottom title plate, graceful fallback for missing art, and optional 3D flip.
 */
export function EvidenceCard({
  card,
  size = "md",
  revealOnMount = false,
  revealDelayMs = 220,
  selectable = false,
  onClick,
}: EvidenceCardProps) {
  const [isFlipped, setIsFlipped] = useState(!revealOnMount && Boolean(card));
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (!revealOnMount || !card) return;
    const timer = setTimeout(() => setIsFlipped(true), revealDelayMs);
    return () => clearTimeout(timer);
  }, [revealOnMount, revealDelayMs, card]);

  const category = card ? CATEGORY_META[card.type] : null;
  const imageSrc = card ? `/cards/${card.slug}.jpg` : null;

  const backFace = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-amber-400/35 bg-gradient-to-br from-zinc-900 via-zinc-950 to-stone-950 p-2 text-center shadow-lg">
      <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-amber-400/20 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.12),transparent_70%)] p-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-400/40 bg-amber-400/10 font-serif text-sm font-bold text-amber-300">
          E
        </span>
        <span className="mt-2 text-[9px] font-bold uppercase tracking-[0.2em] text-amber-200/80">
          Evidence
        </span>
        <span className="mt-0.5 text-[8px] uppercase tracking-widest text-zinc-500">
          Confidencial
        </span>
      </div>
    </div>
  );

  const frontFace =
    card && category ? (
      <div
        className={`flex h-full w-full flex-col overflow-hidden rounded-xl border bg-zinc-950 shadow-xl ${
          selectable
            ? "border-amber-400 ring-2 ring-amber-400/60"
            : category.borderClass
        }`}
      >
        {/* Artwork area */}
        <div className="relative flex-1 overflow-hidden bg-zinc-900">
          {imageSrc && !imageFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageSrc}
              alt={card.name}
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-800 via-zinc-900 to-zinc-950">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-sm font-bold text-zinc-200 shadow-inner"
                style={{ backgroundColor: card.color ?? "#27272a" }}
              >
                {card.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}

          {/* Subtle vignette + crisp category pill */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-black/30" />
          <span
            className={`absolute left-1.5 top-1.5 rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${category.badgeClass}`}
          >
            {category.label}
          </span>
        </div>

        {/* Bottom title plate */}
        <div className="flex items-center justify-center gap-1.5 border-t border-zinc-800 bg-zinc-950 px-2 py-2 text-center">
          {card.color && (
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/50"
              style={{ backgroundColor: card.color }}
            />
          )}
          <span className="truncate font-serif text-xs font-bold tracking-tight text-amber-50">
            {card.name}
          </span>
        </div>
      </div>
    ) : null;

  /**
   * Only mount the 3D perspective/rotateY wrapper when performing a flip animation.
   * Avoiding `preserve-3d` on static cards keeps small labels crisp in Chromium.
   */
  const content = revealOnMount ? (
    <div className={`card-perspective animate-card-pop ${SIZE_CLASSES[size]}`}>
      <div className={`card-flip-inner ${isFlipped && card ? "is-flipped" : ""}`}>
        <div className="card-face">{backFace}</div>
        {frontFace && <div className="card-face card-face-front">{frontFace}</div>}
      </div>
    </div>
  ) : (
    <div className={SIZE_CLASSES[size]}>{frontFace ?? backFace}</div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        disabled={!selectable}
        onClick={onClick}
        className={`group block text-left transition-transform duration-200 ${
          selectable
            ? "cursor-pointer hover:-translate-y-1"
            : "cursor-default"
        } ${size === "md" ? "w-full" : ""}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={`group transition-transform duration-200 hover:-translate-y-1 ${
        size === "md" ? "w-full" : ""
      }`}
    >
      {content}
    </div>
  );
}
