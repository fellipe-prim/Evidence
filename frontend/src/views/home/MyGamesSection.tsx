"use client";

import Link from "next/link";
import { GameStatus, type MyGame } from "@/models";

interface MyGamesSectionProps {
  games: MyGame[] | null;
}

interface GameLink {
  href: string;
  label: string;
  primary: boolean;
}

function linkFor(game: MyGame): GameLink {
  if (game.status === GameStatus.Waiting) {
    return { href: `/sala/${game.code}`, label: "Voltar ao lobby", primary: true };
  }
  if (game.status === GameStatus.InProgress && !game.hasLeft) {
    return { href: `/jogo/${game.code}`, label: "Voltar à partida", primary: true };
  }
  return { href: `/historico/${game.code}`, label: "Ver histórico", primary: false };
}

function statusLabel(game: MyGame): { text: string; className: string } {
  if (game.status === GameStatus.Waiting) {
    return { text: "No lobby", className: "text-sky-300" };
  }
  if (game.status === GameStatus.InProgress) {
    if (game.hasLeft) return { text: "Você saiu", className: "text-zinc-500" };
    if (game.isMyTurn) return { text: "Sua vez!", className: "text-amber-300" };
    if (game.isEliminated) return { text: "Eliminado", className: "text-red-400" };
    return { text: "Em andamento", className: "text-zinc-300" };
  }
  if (game.iWon) return { text: "Você venceu", className: "text-emerald-300" };
  return {
    text: game.winnerUsername ? `Venceu: ${game.winnerUsername}` : "Encerrada",
    className: "text-zinc-400",
  };
}

export function MyGamesSection({ games }: MyGamesSectionProps) {
  return (
    <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          Suas investigações
        </p>
        <h2 className="text-lg font-bold text-zinc-100">Minhas partidas</h2>
      </div>

      {games === null ? (
        <p className="text-xs text-zinc-500">Carregando partidas...</p>
      ) : games.length === 0 ? (
        <p className="text-xs text-zinc-500">
          Você ainda não participou de nenhuma partida.
        </p>
      ) : (
        <ul className="space-y-2">
          {games.map((game) => {
            const link = linkFor(game);
            const status = statusLabel(game);
            return (
              <li
                key={game.code}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/60"
                    style={{ backgroundColor: game.detective.color }}
                    title={game.detective.name}
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-sm font-bold text-amber-200">#{game.code}</p>
                    <p className="truncate text-[11px] text-zinc-400">
                      {game.detective.name} • {game.playerCount}{" "}
                      {game.playerCount === 1 ? "jogador" : "jogadores"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold ${status.className}`}>{status.text}</span>
                  <Link
                    href={link.href}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      link.primary
                        ? "bg-amber-400 text-zinc-950 hover:bg-amber-300"
                        : "border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-500"
                    }`}
                  >
                    {link.label}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
