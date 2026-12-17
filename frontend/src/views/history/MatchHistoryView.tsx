"use client";

import Link from "next/link";
import { useMatchHistoryController } from "@/controllers";
import { HistoryList } from "@/views/game/HistoryList";

interface MatchHistoryViewProps {
  roomCode: string;
}

export function MatchHistoryView({ roomCode }: MatchHistoryViewProps) {
  const { code, state, entries, loadError, isFinished, solutionCards, winnerName } =
    useMatchHistoryController(roomCode);

  if (!state) {
    return (
      <main className="flex min-h-screen flex-1 items-center justify-center bg-zinc-950 p-4 text-zinc-100">
        {loadError ? (
          <div className="max-w-sm space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6 text-center">
            <p className="text-sm text-red-200">{loadError}</p>
            <Link
              href="/"
              className="inline-block rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-zinc-500"
            >
              Voltar ao início
            </Link>
          </div>
        ) : (
          <p className="text-zinc-400">Carregando histórico...</p>
        )}
      </main>
    );
  }

  const me = state.players.find((player) => player.id === state.me.playerId);
  const canReturn = !isFinished && !me?.hasLeft;

  return (
    <div className="min-h-screen bg-zinc-950 p-4 text-zinc-100 sm:p-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                Evidence • Histórico
              </p>
              <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                #{code}
              </span>
            </div>
            <h1 className="text-lg font-bold text-zinc-50 sm:text-xl">
              {isFinished
                ? winnerName
                  ? `${winnerName === "Você" ? "Você venceu" : `${winnerName} venceu`} a investigação`
                  : "Partida encerrada sem vencedor"
                : "Partida em andamento"}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {canReturn && (
              <Link
                href={`/jogo/${code}`}
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-300"
              >
                Voltar à partida
              </Link>
            )}
            <Link
              href="/"
              className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-500"
            >
              Início
            </Link>
          </div>
        </header>

        <div className="grid gap-5 md:grid-cols-[1fr_2fr]">
          <aside className="space-y-4">
            {solutionCards.length > 0 && (
              <section className="space-y-2 rounded-2xl border border-amber-400/30 bg-zinc-900/90 p-4">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                  Envelope Confidencial
                </h2>
                <ul className="space-y-1.5">
                  {solutionCards.map((card) => (
                    <li
                      key={card.id}
                      className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs font-semibold text-amber-100"
                    >
                      {card.color && (
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-white/40"
                          style={{ backgroundColor: card.color }}
                        />
                      )}
                      {card.name}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="space-y-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
              <h2 className="text-sm font-bold text-zinc-100">Detetives</h2>
              <ul className="space-y-1.5">
                {state.players.map((player) => (
                  <li
                    key={player.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-white/60"
                        style={{ backgroundColor: player.detective.color }}
                      />
                      <span className="truncate font-semibold text-zinc-100">
                        {player.username}
                        {player.id === state.me.playerId && (
                          <span className="ml-1 font-normal text-zinc-400">(você)</span>
                        )}
                      </span>
                    </span>
                    {player.id === state.winnerPlayerId ? (
                      <span className="text-[10px] font-bold uppercase text-emerald-300">Venceu</span>
                    ) : player.hasLeft ? (
                      <span className="text-[10px] font-bold uppercase text-zinc-500">Saiu</span>
                    ) : (
                      player.isEliminated && (
                        <span className="text-[10px] font-bold uppercase text-red-400">Eliminado</span>
                      )
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </aside>

          <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
            <h2 className="text-sm font-bold text-zinc-100">Histórico de Jogadas</h2>
            <HistoryList entries={entries} maxHeightClassName="max-h-[70vh]" />
          </section>
        </div>
      </div>
    </div>
  );
}
