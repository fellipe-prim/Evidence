"use client";

import { useMemo, useState } from "react";
import { CardType, type Card } from "@/models";

export type HypothesisMode = "suggestion" | "accusation";

export interface HypothesisSelection {
  suspectCardId: number;
  weaponCardId: number;
  placeCardId: number;
}

interface HypothesisModalProps {
  mode: HypothesisMode;
  cards: Card[];
  /** Locked place card required when `mode === "suggestion"`. */
  lockedPlaceCard?: Card | null;
  onClose: () => void;
  onSubmit: (selection: HypothesisSelection) => void;
}

/**
 * Reusable modal for submitting a suggestion or a final accusation.
 * Locks the place field during suggestions to enforce game rules.
 */
export function HypothesisModal({
  mode,
  cards,
  lockedPlaceCard,
  onClose,
  onSubmit,
}: HypothesisModalProps) {
  const suspects = useMemo(
    () => cards.filter((card) => card.type === CardType.Suspect),
    [cards]
  );
  const weapons = useMemo(
    () => cards.filter((card) => card.type === CardType.Weapon),
    [cards]
  );
  const places = useMemo(
    () => cards.filter((card) => card.type === CardType.Place),
    [cards]
  );

  const [suspectCardId, setSuspectCardId] = useState<number>(
    suspects[0]?.id ?? 0
  );
  const [weaponCardId, setWeaponCardId] = useState<number>(
    weapons[0]?.id ?? 0
  );
  const [placeCardId, setPlaceCardId] = useState<number>(
    mode === "suggestion" && lockedPlaceCard
      ? lockedPlaceCard.id
      : (places[0]?.id ?? 0)
  );

  const isAccusation = mode === "accusation";
  const resolvedPlaceId =
    mode === "suggestion" && lockedPlaceCard ? lockedPlaceCard.id : placeCardId;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!suspectCardId || !weaponCardId || !resolvedPlaceId) return;
    onSubmit({
      suspectCardId,
      weaponCardId,
      placeCardId: resolvedPlaceId,
    });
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
              {isAccusation ? "Jogada Decisiva" : "Investigação"}
            </p>
            <h2 className="text-lg font-bold">
              {isAccusation ? "Fazer Acusação Final" : "Fazer Palpite"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-400 transition hover:text-zinc-100"
          >
            ✕
          </button>
        </div>

        {isAccusation && (
          <div className="mt-3 rounded-xl border border-red-500/40 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200">
            Atenção: se a acusação estiver incorreta, você é eliminado da
            partida e passa apenas a refutar palpites.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Suspect selector */}
          <div>
            <label
              htmlFor="hypothesis-suspect"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400"
            >
              Suspeito
            </label>
            <select
              id="hypothesis-suspect"
              value={suspectCardId}
              onChange={(e) => setSuspectCardId(Number(e.target.value))}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
            >
              {suspects.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.name}
                </option>
              ))}
            </select>
          </div>

          {/* Weapon selector */}
          <div>
            <label
              htmlFor="hypothesis-weapon"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400"
            >
              Arma
            </label>
            <select
              id="hypothesis-weapon"
              value={weaponCardId}
              onChange={(e) => setWeaponCardId(Number(e.target.value))}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
            >
              {weapons.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.name}
                </option>
              ))}
            </select>
          </div>

          {/* Place selector (locked during suggestion) */}
          <div>
            <label
              htmlFor="hypothesis-place"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400"
            >
              Local
            </label>
            {mode === "suggestion" && lockedPlaceCard ? (
              <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-zinc-200">
                <span>{lockedPlaceCard.name}</span>
                <span className="text-[11px] text-zinc-500">Local atual</span>
              </div>
            ) : (
              <select
                id="hypothesis-place"
                value={placeCardId}
                onChange={(e) => setPlaceCardId(Number(e.target.value))}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
              >
                {places.map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-500"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition ${
                isAccusation
                  ? "bg-red-600 text-white hover:bg-red-500"
                  : "bg-amber-400 text-zinc-950 hover:bg-amber-300"
              }`}
            >
              {isAccusation ? "Confirmar Acusação" : "Enviar Palpite"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
