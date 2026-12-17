"use client";

import { useMemo } from "react";
import {
  BOARD_PLACES,
  GameStatus,
  TurnPhase,
  type GameState,
  type GameStatePlayer,
} from "@/models";
import {
  buildBoardLookup,
  computeReachableMoves,
  type BoardPawn,
  type BoardReachability,
} from "./board.controller";

const NO_REACH: BoardReachability = { tiles: new Set(), places: new Set() };

function toBoardPawn(player: GameStatePlayer, state: GameState): BoardPawn {
  return {
    playerId: player.id,
    name: player.username,
    color: player.detective.color,
    posX: player.posX,
    posY: player.posY,
    placeId: player.place,
    isCurrentPlayer:
      state.status === GameStatus.InProgress && player.id === state.currentPlayerId,
    isMe: player.id === state.me.playerId,
    isResponding: player.id === state.lastSuggestion?.pendingPlayerId,
    isEliminated: player.isEliminated,
    isWinner: player.id === state.winnerPlayerId,
  };
}

export function useBoardController(state: GameState | null) {
  const lookup = useMemo(() => buildBoardLookup(BOARD_PLACES), []);

  const pawns = useMemo(
    () => (state ? state.players.map((player) => toBoardPawn(player, state)) : []),
    [state]
  );

  const currentPawn = pawns.find((pawn) => pawn.isCurrentPlayer) ?? null;
  const myPawn = pawns.find((pawn) => pawn.isMe) ?? null;

  const reachability = useMemo(() => {
    const canMove =
      state?.status === GameStatus.InProgress &&
      state.turnPhase === TurnPhase.Moving &&
      state.diceValue !== null &&
      myPawn?.isCurrentPlayer;
    if (!state || !myPawn || !canMove) return NO_REACH;
    return computeReachableMoves(myPawn, state.diceValue ?? 0, pawns, BOARD_PLACES);
  }, [state, myPawn, pawns]);

  return {
    places: BOARD_PLACES,
    lookup,
    pawns,
    currentPawn,
    myPawn,
    reachableTiles: reachability.tiles,
    enterablePlaces: reachability.places,
  };
}
