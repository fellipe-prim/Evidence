"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { cardsApi, gamePlayApi } from "@/lib/api";
import { useSyncedResource } from "@/lib/useSyncedResource";
import { GameStatus, TurnPhase, type Card, type GameState } from "@/models";
import type { GameLogEntry } from "@/views/game/GameLogView";
import { coordKey } from "./board.controller";
import { describeStateChange, placeName, playerName } from "./game-log.controller";
import { useBoardController } from "./useBoardController";

const POLL_INTERVAL_MS = 2000;
const MAX_LOG_ENTRIES = 50;
const PHASES_THAT_CAN_END: readonly TurnPhase[] = [
  TurnPhase.Moving,
  TurnPhase.InPlace,
  TurnPhase.Ending,
];

function describeStatus(
  state: GameState,
  isMyTurn: boolean,
  hasMoves: boolean,
  myPlace: string | null
): string {
  if (state.status === GameStatus.Finished) return "A partida terminou.";
  if (!isMyTurn) {
    return `Vez de ${playerName(state, state.currentPlayerId)}. Aguarde a sua vez.`;
  }
  switch (state.turnPhase) {
    case TurnPhase.Rolling:
      return "Sua vez! Role o dado (1d6).";
    case TurnPhase.Moving:
      return hasMoves
        ? `Você tirou ${state.diceValue}. Escolha uma casa destacada ou entre em um local ao alcance.`
        : `Você tirou ${state.diceValue}, mas não há movimentos possíveis. Passe a vez.`;
    case TurnPhase.InPlace:
      return `Você está em ${myPlace ? placeName(myPlace) : "um local"}. Passe a vez quando terminar.`;
    default:
      return "Movimento concluído. Passe a vez.";
  }
}

export function useGameController(roomCode: string) {
  const router = useRouter();
  const code = roomCode.toUpperCase();
  const [cards, setCards] = useState<Card[]>([]);

  const {
    data: state,
    loadError,
    actionError,
    pendingAction,
    run,
  } = useSyncedResource<GameState>({
    key: code,
    intervalMs: POLL_INTERVAL_MS,
    load: async () => {
      const [first, catalog] = await Promise.all([
        gamePlayApi.state(code),
        cardsApi.list(),
      ]);
      setCards(catalog);
      return first;
    },
    refresh: () => gamePlayApi.state(code),
  });

  const board = useBoardController(state);

  const [loggedState, setLoggedState] = useState<GameState | null>(null);
  const [logs, setLogs] = useState<GameLogEntry[]>([]);
  if (state && state !== loggedState) {
    setLoggedState(state);
    const entries = describeStateChange(loggedState, state);
    if (entries.length > 0) {
      setLogs((prev) => [...entries.reverse(), ...prev].slice(0, MAX_LOG_ENTRIES));
    }
  }

  useEffect(() => {
    if (state?.status === GameStatus.Waiting) router.replace(`/sala/${code}`);
  }, [state?.status, code, router]);

  const isMyTurn =
    state?.status === GameStatus.InProgress &&
    state.currentPlayerId === state.me.playerId;
  const isBusy = pendingAction !== null;
  const hasMoves = board.reachableTiles.size + board.enterablePlaces.size > 0;

  const canRoll = isMyTurn && state?.turnPhase === TurnPhase.Rolling && !isBusy;
  const canEndTurn =
    isMyTurn && !!state && PHASES_THAT_CAN_END.includes(state.turnPhase) && !isBusy;

  const rollDice = () => {
    if (canRoll) void run("roll", () => gamePlayApi.rollDice(code));
  };

  const moveToTile = (x: number, y: number) => {
    if (isBusy || !board.reachableTiles.has(coordKey(x, y))) return;
    void run("move", () => gamePlayApi.move(code, x, y));
  };

  const enterPlace = (placeId: string) => {
    if (isBusy || !board.enterablePlaces.has(placeId)) return;
    void run("move", () => gamePlayApi.enterPlace(code, placeId));
  };

  const endTurn = () => {
    if (canEndTurn) void run("end", () => gamePlayApi.endTurn(code));
  };

  const hand = useMemo(() => state?.me.hand ?? [], [state]);
  const ownedCardIds = useMemo(() => new Set(hand.map((card) => card.id)), [hand]);
  const statusMessage = state
    ? describeStatus(state, isMyTurn, hasMoves, board.myPawn?.placeId ?? null)
    : "";

  return {
    ...board,
    state,
    cards,
    hand,
    ownedCardIds,
    logs,
    loadError,
    actionError,
    isMyTurn,
    canRoll,
    canEndTurn,
    statusMessage,
    rollDice,
    moveToTile,
    enterPlace,
    endTurn,
  };
}
