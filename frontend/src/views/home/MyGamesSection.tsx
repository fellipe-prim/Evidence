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

const MAX_RECENT_GAMES = 10;

export function MyGamesSection({ games }: MyGamesSectionProps) {
  const recentGames = games ? games.slice(0, MAX_RECENT_GAMES) : null;

  return (
    <section className="space-y-3 rounded-2xl border border-amber-400/20 bg-[#14100d]/95 p-6 shadow-xl">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
            Suas investigações
          </p>
          <h2 className="font-serif text-lg font-bold text-[#f5ebd6]">
            Minhas partidas
          </h2>
        </div>
        {games && games.length > MAX_RECENT_GAMES && (
          <span className="font-mono text-[11px] text-stone-400">
            Mostrando as {MAX_RECENT_GAMES} mais recentes
          </span>
        )}
      </div>

      {recentGames === null ? (
        <p className="text-xs text-stone-400">Carregando partidas...</p>
      ) : recentGames.length === 0 ? (
        <p className="text-xs text-stone-400">
          Você ainda não participou de nenhuma partida.
        </p>
      ) : (
        <ul className="space-y-2">
          {recentGames.map((game) => {
            const link = linkFor(game);
            const status = statusLabel(game);
            return (
              <li
                key={game.code}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-800 bg-black/50 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border-2 bg-stone-900 bg-cover bg-center shadow"
                    style={{
                      borderColor: game.detective.color,
                      backgroundImage: `url('/detectives/${game.detective.slug}.jpg')`,
                    }}
                    title={game.detective.name}
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-sm font-bold text-amber-200">
                      #{game.code}
                    </p>
                    <p className="truncate text-[11px] text-stone-400">
                      {game.detective.name} • {game.playerCount}{" "}
                      {game.playerCount === 1 ? "jogador" : "jogadores"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold ${status.className}`}>
                    {status.text}
                  </span>
                  <Link
                    href={link.href}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      link.primary
                        ? "bg-[#d4a24c] text-stone-950 hover:bg-amber-300"
                        : "border border-stone-700 bg-black/60 text-stone-200 hover:border-amber-400/50 hover:text-amber-200"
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
