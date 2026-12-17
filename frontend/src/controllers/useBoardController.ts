"use client";

import { useEffect, useMemo, useState } from "react";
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
  coordKey,
  findMovePath,
  type BoardCoord,
  type BoardPawn,
  type BoardReachability,
} from "./board.controller";

const NO_REACH: BoardReachability = { tiles: new Set(), places: new Set() };
const WALK_STEP_MS = 180;

interface PawnWalk {
  playerId: number;
  path: BoardCoord[];
  step: number;
}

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
    isAway: player.isAway,
    hasLeft: player.hasLeft,
    isWinner: player.id === state.winnerPlayerId,
  };
}

function toBoardPawns(state: GameState): BoardPawn[] {
  return state.players.map((player) => toBoardPawn(player, state));
}

function onBoard(pawns: BoardPawn[]): BoardPawn[] {
  return pawns.filter((pawn) => !pawn.hasLeft);
}

function walkTargets(after: GameStatePlayer): Set<string> {
  if (after.place) {
    const place = BOARD_PLACES.find((item) => item.id === after.place);
    return new Set(place?.doors.map((door) => coordKey(door.x, door.y)) ?? []);
  }
  return after.posX === null || after.posY === null
    ? new Set()
    : new Set([coordKey(after.posX, after.posY)]);
}

function detectWalk(prev: GameState | null, next: GameState): PawnWalk | null {
  if (!prev || prev.currentPlayerId === null) return null;
  const before = prev.players.find((player) => player.id === prev.currentPlayerId);
  const after = next.players.find((player) => player.id === prev.currentPlayerId);
  if (!before || !after) return null;
  const moved =
    after.place !== before.place || after.posX !== before.posX || after.posY !== before.posY;
  if (!moved || (after.place !== null && after.place === before.place)) return null;

  const prevPawns = toBoardPawns(prev);
  const mover = prevPawns.find((pawn) => pawn.playerId === before.id);
  if (!mover) return null;
  const steps = prev.turnPhase === TurnPhase.Moving ? prev.diceValue : null;
  const path = findMovePath(mover, steps, walkTargets(after), onBoard(prevPawns), BOARD_PLACES);
  return path && path.length > 0 ? { playerId: before.id, path, step: 0 } : null;
}

export function useBoardController(state: GameState | null) {
  const lookup = useMemo(() => buildBoardLookup(BOARD_PLACES), []);

  const [walkedState, setWalkedState] = useState<GameState | null>(null);
  const [walk, setWalk] = useState<PawnWalk | null>(null);
  if (state && state !== walkedState) {
    setWalkedState(state);
    const next = detectWalk(walkedState, state);
    if (next) setWalk(next);
  }

  useEffect(() => {
    if (!walk) return;
    const timer = setTimeout(
      () =>
        setWalk((current) =>
          current && current.step + 1 < current.path.length
            ? { ...current, step: current.step + 1 }
            : null
        ),
      WALK_STEP_MS
    );
    return () => clearTimeout(timer);
  }, [walk]);

  const realPawns = useMemo(() => (state ? toBoardPawns(state) : []), [state]);
  const pawns = useMemo(() => {
    if (!walk) return realPawns;
    const tile = walk.path[walk.step];
    return realPawns.map((pawn) =>
      pawn.playerId === walk.playerId
        ? { ...pawn, placeId: null, posX: tile.x, posY: tile.y }
        : pawn
    );
  }, [realPawns, walk]);

  const currentPawn = realPawns.find((pawn) => pawn.isCurrentPlayer) ?? null;
  const myPawn = realPawns.find((pawn) => pawn.isMe) ?? null;

  const reachability = useMemo(() => {
    const canMove =
      state?.status === GameStatus.InProgress &&
      state.turnPhase === TurnPhase.Moving &&
      state.diceValue !== null &&
      myPawn?.isCurrentPlayer;
    if (!state || !myPawn || !canMove) return NO_REACH;
    return computeReachableMoves(myPawn, state.diceValue ?? 0, onBoard(realPawns), BOARD_PLACES);
  }, [state, myPawn, realPawns]);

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
