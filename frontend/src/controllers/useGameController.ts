"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { cardsApi, gamePlayApi } from "@/lib/api";
import { useSyncedResource } from "@/lib/useSyncedResource";
import {
  CardType,
  GameStatus,
  ResponseResult,
  TurnPhase,
  type Card,
  type GameState,
  type GameStateSuggestion,
} from "@/models";
import type { GameOverOutcome } from "@/views/game/GameOverModal";
import { coordKey } from "./board.controller";
import { placeName, playerName, toLogEntries } from "./game-log.controller";
import { useBoardController } from "./useBoardController";
import { useGameEvents } from "./useGameEvents";

const POLL_INTERVAL_MS = 2000;
const MAX_LOG_ENTRIES = 50;
const PHASES_THAT_CAN_END: readonly TurnPhase[] = [
  TurnPhase.Moving,
  TurnPhase.InPlace,
  TurnPhase.Ending,
];
const PHASES_THAT_CAN_SUGGEST: readonly TurnPhase[] = [
  TurnPhase.Moving,
  TurnPhase.InPlace,
];

export interface GameOverInfo {
  outcome: GameOverOutcome;
  winnerName?: string;
  solutionCards: Card[];
}

interface StatusContext {
  isMyTurn: boolean;
  isEliminated: boolean;
  hasLeft: boolean;
  hasMoves: boolean;
  myPlace: string | null;
  suggestion: GameStateSuggestion | null;
}

function describeStatus(
  state: GameState,
  { isMyTurn, isEliminated, hasLeft, hasMoves, myPlace, suggestion }: StatusContext
): string {
  if (state.status === GameStatus.Finished) {
    return state.winnerPlayerId === state.me.playerId
      ? "Você solucionou o caso! Fim de jogo."
      : `${playerName(state, state.winnerPlayerId)} venceu a partida.`;
  }

  if (state.turnPhase === TurnPhase.WaitingRefutation && suggestion) {
    const author = playerName(state, suggestion.playerId);
    if (suggestion.pendingPlayerId === state.me.playerId) {
      return `Escolha uma carta para mostrar em segredo a ${author}.`;
    }
    const responder = playerName(state, suggestion.pendingPlayerId);
    return isMyTurn
      ? `Aguardando ${responder} refutar o seu palpite.`
      : `Aguardando ${responder} refutar o palpite de ${author}.`;
  }

  if (hasLeft) return "Você saiu desta partida.";

  if (isEliminated) {
    return `Você foi eliminado, mas continua refutando palpites. Vez de ${playerName(state, state.currentPlayerId)}.`;
  }

  if (!isMyTurn) {
    return `Vez de ${playerName(state, state.currentPlayerId)}. Aguarde a sua vez.`;
  }

  const placeLabel = myPlace ? placeName(myPlace) : null;
  switch (state.turnPhase) {
    case TurnPhase.Rolling:
      return "Sua vez! Role o dado (1d6).";
    case TurnPhase.Moving: {
      const stay = placeLabel ? ` Ou fique em ${placeLabel} e dê um palpite.` : "";
      return hasMoves
        ? `Você tirou ${state.diceValue}. Escolha uma casa destacada ou entre em um local ao alcance.${stay}`
        : `Você tirou ${state.diceValue}, mas não há movimentos possíveis.${stay || " Passe a vez."}`;
    }
    case TurnPhase.InPlace:
      return `Você está em ${placeLabel ?? "um local"}. Dê um palpite ou passe a vez.`;
    default:
      if (!suggestion) return "Movimento concluído. Passe a vez.";
      return wasRefuted(suggestion)
        ? "Palpite refutado. Se já sabe a solução, acuse agora; senão a vez passa sozinha."
        : "Ninguém refutou o seu palpite! Acuse agora ou passe a vez.";
  }
}

function wasRefuted(suggestion: GameStateSuggestion): boolean {
  return suggestion.responses.some((response) => response.result === ResponseResult.Showed);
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
  const events = useGameEvents(code, state?.lastEventId);
  const history = useMemo(
    () =>
      state
        ? toLogEntries({ players: state.players, myPlayerId: state.me.playerId, cards }, events)
        : [],
    [state, cards, events]
  );
  const logs = useMemo(() => history.slice(0, MAX_LOG_ENTRIES), [history]);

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
  const canAccuse = isMyTurn && state?.turnPhase !== TurnPhase.WaitingRefutation && !isBusy;
  const mePlayer = state?.players.find((player) => player.id === state.me.playerId);
  const isEliminated = mePlayer?.isEliminated ?? false;
  const hasLeft = mePlayer?.hasLeft ?? false;
  const canAbandon = state?.status === GameStatus.InProgress && !hasLeft && !isBusy;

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
  const knownCardIds = useMemo(
    () =>
      new Set(
        [
          ...hand,
          ...(state?.me.seenCards ?? []),
          ...(state?.players.flatMap((player) => player.revealedHand) ?? []),
        ].map((card) => card.id)
      ),
    [hand, state]
  );

  const suggestion =
    state?.lastSuggestion && state.lastSuggestion.turnNumber === state.turnNumber
      ? state.lastSuggestion
      : null;
  const myPlace = board.myPawn?.placeId ?? null;
  const myPlaceCard =
    cards.find((card) => card.type === CardType.Place && card.slug === myPlace) ?? null;
  const isRefuting =
    state?.turnPhase === TurnPhase.WaitingRefutation &&
    suggestion?.pendingPlayerId === state.me.playerId;
  const canSuggest =
    isMyTurn &&
    !!state &&
    !!myPlaceCard &&
    PHASES_THAT_CAN_SUGGEST.includes(state.turnPhase) &&
    !isBusy;

  const suggest = (suspectCardId: number, weaponCardId: number) =>
    canSuggest
      ? run("suggest", () => gamePlayApi.suggest(code, suspectCardId, weaponCardId))
      : Promise.resolve(false);

  const accuse = (suspectCardId: number, weaponCardId: number, placeCardId: number) =>
    canAccuse
      ? run("accuse", () => gamePlayApi.accuse(code, suspectCardId, weaponCardId, placeCardId))
      : Promise.resolve(false);

  const abandon = async () => {
    if (!canAbandon) return;
    const ok = await run("abandon", () => gamePlayApi.abandon(code));
    if (ok) router.push("/");
  };

  const respond = (cardId: number) => {
    if (isRefuting && !isBusy) void run("respond", () => gamePlayApi.respond(code, cardId));
  };

  const autoPassKey =
    isMyTurn && state?.turnPhase === TurnPhase.Ending && suggestion && wasRefuted(suggestion)
      ? suggestion.id
      : null;

  const statusMessage = state
    ? describeStatus(state, { isMyTurn, isEliminated, hasLeft, hasMoves, myPlace, suggestion })
    : "";

  const solutionCards = state?.solution
    ? [state.solution.suspect, state.solution.weapon, state.solution.place]
    : [];
  let gameOver: GameOverInfo | null = null;
  if (state?.status === GameStatus.Finished && solutionCards.length > 0) {
    gameOver = {
      outcome: "victory",
      winnerName:
        state.winnerPlayerId === state.me.playerId
          ? undefined
          : playerName(state, state.winnerPlayerId),
      solutionCards,
    };
  } else if (isEliminated && solutionCards.length > 0) {
    gameOver = { outcome: "eliminated", solutionCards };
  }

  return {
    ...board,
    state,
    cards,
    hand,
    knownCardIds,
    suggestion,
    myPlaceCard,
    logs,
    history,
    loadError,
    actionError,
    isMyTurn,
    canRoll,
    canEndTurn,
    canSuggest,
    canAccuse,
    canAbandon,
    isLeaving: pendingAction === "abandon",
    isRefuting,
    isEliminated,
    gameOver,
    autoPassKey,
    statusMessage,
    rollDice,
    moveToTile,
    enterPlace,
    endTurn,
    suggest,
    accuse,
    abandon,
    respond,
  };
}
