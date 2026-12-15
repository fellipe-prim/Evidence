"use client";

import { CardType, type Card } from "@/models";

interface HandViewProps {
  cards: Card[];
  /** Optional set of card IDs eligible to refute an active suggestion. */
  selectableCardIds?: Set<number>;
  /** Fired when the player clicks an eligible card to show during refutation. */
  onSelectCard?: (card: Card) => void;
}

const CATEGORY_LABELS: Record<CardType, { label: string; accent: string }> = {
  [CardType.Suspect]: {
    label: "Suspeito",
    accent: "text-rose-300 border-rose-500/30 bg-rose-500/10",
  },
  [CardType.Weapon]: {
    label: "Arma",
    accent: "text-amber-300 border-amber-500/30 bg-amber-500/10",
  },
  [CardType.Place]: {
    label: "Local",
    accent: "text-sky-300 border-sky-500/30 bg-sky-500/10",
  },
};

/**
 * Pure presentation view for the local player's private hand (`player_hands`).
 * Supports highlighting eligible cards during the `WaitingRefutation` turn phase.
 */
export function HandView({
  cards,
  selectableCardIds,
  onSelectCard,
}: HandViewProps) {
  const isRefuting = Boolean(selectableCardIds && selectableCardIds.size > 0);

  return (
    <section className="w-full max-w-[960px] space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-zinc-100">
            Suas Cartas ({cards.length})
          </h2>
          <p className="text-[11px] text-zinc-400">
            {isRefuting
              ? "Selecione uma carta destacada para refutar o palpite"
              : "Visível apenas para você — cartas descartadas da solução"}
          </p>
        </div>
      </div>

      {cards.length === 0 ? (
        <p className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-xs text-zinc-500">
          Nenhuma carta distribuída ainda.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {cards.map((card) => {
            const category = CATEGORY_LABELS[card.type];
            const isSelectable = selectableCardIds?.has(card.id) ?? false;

            return (
              <button
                key={card.id}
                type="button"
                disabled={!isSelectable || !onSelectCard}
                onClick={() => isSelectable && onSelectCard?.(card)}
                className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                  isSelectable
                    ? "cursor-pointer border-amber-400 bg-amber-400/10 ring-1 ring-amber-400/60 hover:-translate-y-0.5 hover:bg-amber-400/20"
                    : "border-zinc-800 bg-zinc-950/90"
                }`}
              >
                <span
                  className={`inline-block w-fit rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${category.accent}`}
                >
                  {category.label}
                </span>

                <div className="mt-3 flex items-center gap-2">
                  {card.color && (
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/40"
                      style={{ backgroundColor: card.color }}
                    />
                  )}
                  <span className="text-xs font-bold leading-snug text-zinc-100">
                    {card.name}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
