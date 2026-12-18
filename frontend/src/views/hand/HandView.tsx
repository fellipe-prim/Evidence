"use client";

import type { Card } from "@/models";
import { EvidenceCard } from "@/views/cards/EvidenceCard";

interface HandViewProps {
  cards: Card[];
  /** Optional set of card IDs eligible to refute an active suggestion. */
  selectableCardIds?: Set<number>;
  /** Fired when the player clicks an eligible card to show during refutation. */
  onSelectCard?: (card: Card) => void;
}

/**
 * Pure presentation view for the local player's private hand (`player_hands`).
 * Renders illustrated Evidence cards with bottom name plates and hover lift.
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
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {cards.map((card) => {
            const isSelectable = selectableCardIds?.has(card.id) ?? false;
            return (
              <EvidenceCard
                key={card.id}
                card={card}
                size="md"
                selectable={isSelectable}
                onClick={
                  onSelectCard
                    ? () => isSelectable && onSelectCard(card)
                    : undefined
                }
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
