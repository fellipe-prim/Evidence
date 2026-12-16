"use client";

import { useState } from "react";
import { CardType, ResponseResult, type Card } from "@/models";

interface RefutationModalProps {
  /** Display name of the player who made the active suggestion. */
  authorName: string;
  /** The three cards named in the active suggestion (suspect, weapon, place). */
  suggestedCards: Card[];
  /** Local player's private hand used to compute eligible refutation cards. */
  playerHand: Card[];
  /** Emits the player's refutation response (`Showed` with card, or `Passed`). */
  onRespond: (result: ResponseResult, shownCard?: Card) => void;
  /** Optional close handler used during local mock testing. */
  onClose?: () => void;
}

const TYPE_LABELS: Record<CardType, string> = {
  [CardType.Suspect]: "Suspeito",
  [CardType.Weapon]: "Arma",
  [CardType.Place]: "Local",
};

/**
 * Modal displayed to `pendingResponderPlayerId` during `TurnPhase.WaitingRefutation`.
 * Enforces the rule that a player holding at least one matching card must show one.
 */
export function RefutationModal({
  authorName,
  suggestedCards,
  playerHand,
  onRespond,
  onClose,
}: RefutationModalProps) {
  const suggestedIds = new Set(suggestedCards.map((card) => card.id));
  const matchingCards = playerHand.filter((card) => suggestedIds.has(card.id));

  const [selectedCardId, setSelectedCardId] = useState<number | null>(
    matchingCards[0]?.id ?? null
  );

  const canShowCard = matchingCards.length > 0;
  const selectedCard =
    matchingCards.find((card) => card.id === selectedCardId) ?? null;

  const handleConfirm = () => {
    if (canShowCard) {
      if (!selectedCard) return;
      onRespond(ResponseResult.Showed, selectedCard);
      return;
    }
    onRespond(ResponseResult.Passed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-zinc-700 bg-zinc-900 p-5 text-zinc-100 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
              Refutação de Palpite
            </p>
            <h2 className="text-lg font-bold">
              {authorName} fez um palpite
            </h2>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-400 transition hover:text-zinc-100"
            >
              ✕
            </button>
          )}
        </div>

        {/* Active suggestion summary */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {suggestedCards.map((card) => (
            <div
              key={card.id}
              className="rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-center"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                {TYPE_LABELS[card.type]}
              </p>
              <p className="mt-1 text-xs font-bold text-zinc-100">
                {card.name}
              </p>
            </div>
          ))}
        </div>

        {/* Matching cards or pass state */}
        <div className="mt-4 space-y-2.5">
          {canShowCard ? (
            <>
              <p className="text-xs text-zinc-300">
                Você possui{" "}
                <strong className="text-amber-300">
                  {matchingCards.length}
                </strong>{" "}
                {matchingCards.length === 1
                  ? "carta compatível"
                  : "cartas compatíveis"}
                . Escolha qual mostrar em segredo para{" "}
                <strong>{authorName}</strong>:
              </p>

              <div className="space-y-2">
                {matchingCards.map((card) => {
                  const isSelected = card.id === selectedCardId;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setSelectedCardId(card.id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                        isSelected
                          ? "border-amber-400 bg-amber-400/15 text-amber-50"
                          : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-600"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {card.color && (
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/40"
                            style={{ backgroundColor: card.color }}
                          />
                        )}
                        <span className="text-xs font-bold">{card.name}</span>
                      </div>
                      <span className="text-[10px] uppercase tracking-wider text-zinc-400">
                        {TYPE_LABELS[card.type]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 text-xs text-zinc-400">
              Você não possui nenhuma das cartas citadas neste palpite. Passe a
              vez para o próximo jogador.
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-500"
            >
              Fechar
            </button>
          )}
          <button
            type="button"
            onClick={handleConfirm}
            disabled={canShowCard && !selectedCard}
            className="cursor-pointer rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {canShowCard ? "Mostrar Carta em Segredo" : "Passar a Vez"}
          </button>
        </div>
      </div>
    </div>
  );
}
