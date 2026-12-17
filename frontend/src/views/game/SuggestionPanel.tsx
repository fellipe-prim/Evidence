"use client";

import {
  ResponseResult,
  type GameStatePlayer,
  type GameStateSuggestion,
} from "@/models";

interface SuggestionPanelProps {
  suggestion: GameStateSuggestion;
  players: GameStatePlayer[];
  myPlayerId: number;
}

const STEP_DELAY_MS = 700;

function consultedPlayers(
  suggestion: GameStateSuggestion,
  players: GameStatePlayer[]
): GameStatePlayer[] {
  const order = [...players].sort((a, b) => a.turnOrder - b.turnOrder);
  const start = order.findIndex((player) => player.id === suggestion.playerId);
  const others = [...order.slice(start + 1), ...order.slice(0, start)];
  const count = suggestion.responses.length + (suggestion.pendingPlayerId ? 1 : 0);
  return others.slice(0, count);
}

export function SuggestionPanel({ suggestion, players, myPlayerId }: SuggestionPanelProps) {
  const author = players.find((player) => player.id === suggestion.playerId);
  const authorLabel = suggestion.playerId === myPlayerId ? "Você" : author?.username;
  const consulted = consultedPlayers(suggestion, players);
  const finished = suggestion.pendingPlayerId === null;
  const refuted = suggestion.responses.some(
    (response) => response.result === ResponseResult.Showed
  );
  const cards = [suggestion.suspect, suggestion.weapon, suggestion.place];

  return (
    <section className="w-full max-w-[960px] space-y-3 rounded-2xl border border-violet-500/30 bg-zinc-900/90 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {author && (
            <span
              className="h-3.5 w-3.5 rounded-full border-2 border-white"
              style={{ backgroundColor: author.detective.color }}
            />
          )}
          <h2 className="text-sm font-bold text-zinc-100">{authorLabel} palpitou</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {cards.map((card) => (
            <span
              key={card.id}
              className="flex items-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs font-semibold text-violet-100"
            >
              {card.color && (
                <span
                  className="h-2.5 w-2.5 rounded-full border border-white/40"
                  style={{ backgroundColor: card.color }}
                />
              )}
              {card.name}
            </span>
          ))}
        </div>
      </div>

      <ol className="space-y-1.5">
        {consulted.map((player, index) => {
          const response = suggestion.responses[index];
          const isMe = player.id === myPlayerId;
          const name = isMe ? "Você" : player.username;
          const isPending = !response && player.id === suggestion.pendingPlayerId;

          let detail: string;
          let tone: string;
          if (isPending) {
            detail = isMe ? "Escolha uma carta para mostrar" : "Escolhendo uma carta...";
            tone = "border-sky-400/60 bg-sky-500/10 text-sky-100";
          } else if (response?.result === ResponseResult.Showed) {
            detail = response.shownCard
              ? `Mostrou ${response.shownCard.name}`
              : "Mostrou uma carta";
            tone = "border-emerald-500/50 bg-emerald-500/10 text-emerald-100";
          } else {
            detail = "Não tinha nenhuma das cartas — passou";
            tone = "border-zinc-800 bg-zinc-950 text-zinc-400";
          }

          return (
            <li
              key={player.id}
              className={`flex animate-step-in items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs ${tone}`}
              style={{ animationDelay: `${index * STEP_DELAY_MS}ms` }}
            >
              <span className="flex items-center gap-2 font-semibold">
                <span
                  className="h-3 w-3 rounded-full border border-white/60"
                  style={{ backgroundColor: player.detective.color }}
                />
                {name}
              </span>
              <span className="flex items-center gap-2">
                {isPending && (
                  <span className="h-2 w-2 animate-pulse rounded-full bg-sky-300" />
                )}
                {detail}
              </span>
            </li>
          );
        })}
      </ol>

      {finished && !refuted && (
        <p
          className="animate-step-in rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200"
          style={{ animationDelay: `${consulted.length * STEP_DELAY_MS}ms` }}
        >
          Ninguém pôde refutar o palpite.
        </p>
      )}
    </section>
  );
}
