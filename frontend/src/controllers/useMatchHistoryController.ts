"use client";

import { useEffect, useMemo, useState } from "react";
import { cardsApi, gamePlayApi, getErrorMessage } from "@/lib/api";
import { GameStatus, type Card, type GameEvent, type GameState } from "@/models";
import { playerName, toLogEntries } from "./game-log.controller";

interface MatchHistory {
  state: GameState;
  cards: Card[];
  events: GameEvent[];
}

export function useMatchHistoryController(roomCode: string) {
  const code = roomCode.toUpperCase();
  const [history, setHistory] = useState<MatchHistory | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([gamePlayApi.state(code), cardsApi.list(), gamePlayApi.events(code)]).then(
      ([state, cards, events]) => {
        if (!cancelled) setHistory({ state, cards, events });
      },
      (error) => {
        if (!cancelled) setLoadError(getErrorMessage(error));
      }
    );
    return () => {
      cancelled = true;
    };
  }, [code]);

  const entries = useMemo(
    () =>
      history
        ? toLogEntries(
            {
              players: history.state.players,
              myPlayerId: history.state.me.playerId,
              cards: history.cards,
            },
            history.events
          )
        : [],
    [history]
  );

  const state = history?.state ?? null;
  const solution = state?.solution;
  return {
    code,
    state,
    entries,
    loadError,
    isFinished: state?.status === GameStatus.Finished,
    solutionCards: solution ? [solution.suspect, solution.weapon, solution.place] : [],
    winnerName:
      state && state.winnerPlayerId !== null ? playerName(state, state.winnerPlayerId) : null,
  };
}
