"use client";

import Link from "next/link";
import { CardType, type Card } from "@/models";

export type GameOverOutcome = "victory" | "eliminated";

interface GameOverModalProps {
  /** Whether the local player solved the case or was eliminated by a wrong accusation. */
  outcome: GameOverOutcome;
  /** Name of the winning player when `outcome === "victory"`. */
  winnerName?: string;
  /** Confidential solution cards (`game_solutions`: suspect, weapon, place). */
  solutionCards: Card[];
  /** Current room code used to link back to the lobby. */
  roomCode?: string;
  /** Optional handler to close the modal when eliminated and continue refuting. */
  onContinueSpectating?: () => void;
}

const TYPE_LABELS: Record<CardType, string> = {
  [CardType.Suspect]: "Suspeito",
  [CardType.Weapon]: "Arma",
  [CardType.Place]: "Local",
};

/**
 * End-of-match / elimination modal revealing the confidential crime envelope.
 */
export function GameOverModal({
  outcome,
  winnerName,
  solutionCards,
  roomCode,
  onContinueSpectating,
}: GameOverModalProps) {
  const isVictory = outcome === "victory";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-zinc-700 bg-zinc-900 p-6 text-zinc-100 shadow-2xl">
        <div className="space-y-1 text-center">
          <p
            className={`text-xs font-bold uppercase tracking-widest ${
              isVictory ? "text-emerald-400" : "text-red-400"
            }`}
          >
            {isVictory ? "Caso Encerrado" : "Acusação Incorreta"}
          </p>
          <h2 className="text-2xl font-bold text-zinc-50">
            {isVictory
              ? `${winnerName ?? "Você"} venceu a investigação!`
              : "Você foi eliminado"}
          </h2>
          <p className="text-xs leading-relaxed text-zinc-400">
            {isVictory
              ? "O envelope confidencial foi aberto e o mistério da cidade foi resolvido."
              : "Sua acusação não bateu com o envelope confidencial. Você ainda participa refutando palpites."}
          </p>
        </div>

        {/* Confidential envelope reveal */}
        <div className="mt-5 space-y-2">
          <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-amber-400">
            Envelope Confidencial
          </p>
          <div className="grid grid-cols-3 gap-2">
            {solutionCards.map((card) => (
              <div
                key={card.id}
                className="rounded-xl border border-amber-400/30 bg-zinc-950 p-3 text-center"
              >
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  {TYPE_LABELS[card.type]}
                </p>
                <div className="mt-1.5 flex items-center justify-center gap-1.5">
                  {card.color && (
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/40"
                      style={{ backgroundColor: card.color }}
                    />
                  )}
                  <span className="text-xs font-bold text-amber-100">
                    {card.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation actions */}
        <div className="mt-6 flex flex-col gap-2">
          {!isVictory && onContinueSpectating && (
            <button
              type="button"
              onClick={onContinueSpectating}
              className="w-full cursor-pointer rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-300"
            >
              Continuar na Partida (Refutar Palpites)
            </button>
          )}

          {roomCode && (
            <Link
              href={`/sala/${roomCode.toUpperCase()}`}
              className={`w-full rounded-xl px-4 py-2.5 text-center text-xs font-bold transition ${
                isVictory
                  ? "bg-amber-400 text-zinc-950 hover:bg-amber-300"
                  : "border border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500"
              }`}
            >
              Voltar ao Lobby
            </Link>
          )}

          <Link
            href="/"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-center text-xs font-semibold text-zinc-300 transition hover:border-zinc-500"
          >
            Voltar ao Início
          </Link>
        </div>
      </div>
    </div>
  );
}
