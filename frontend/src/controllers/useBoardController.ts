"use client";

import { useMemo, useState } from "react";
import { BOARD_PLACES } from "@/models";
import type { GameLogEntry, GameLogType } from "@/views/game/GameLogView";
import {
  buildBoardLookup,
  computeReachableMoves,
  rollD6,
  type BoardPawn,
} from "./board.controller";

function createLogEntry(type: GameLogType, message: string): GameLogEntry {
  const now = new Date();
  const timestamp = now.toTimeString().slice(0, 8);
  return {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    message,
    timestamp,
  };
}

/** Mock starting pawns used until game state is synced with NestJS via WebSocket. */
const INITIAL_MOCK_PAWNS: BoardPawn[] = [
  {
    playerId: 1,
    name: "Você",
    color: "#dc2626",
    posX: 8,
    posY: 7,
    placeId: null,
    isCurrentPlayer: true,
  },
  {
    playerId: 2,
    name: "Jogador 2",
    color: "#d97706",
    posX: 18,
    posY: 7,
    placeId: null,
  },
  {
    playerId: 3,
    name: "Jogador 3",
    color: "#2563eb",
    posX: 8,
    posY: 19,
    placeId: null,
  },
  {
    playerId: 4,
    name: "Jogador 4",
    color: "#9333ea",
    posX: null,
    posY: null,
    placeId: "boate",
  },
];

/**
 * React controller managing local board movement state and actions.
 * Actions will later emit events to the NestJS backend.
 */
export function useBoardController(initialPawns: BoardPawn[] = INITIAL_MOCK_PAWNS) {
  const [pawns, setPawns] = useState<BoardPawn[]>(() =>
    initialPawns.map((pawn) => ({ ...pawn }))
  );
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState(
    "Role o dado (1d6) para ver os tiles alcançáveis."
  );
  const [logs, setLogs] = useState<GameLogEntry[]>(() => [
    createLogEntry("system", "Partida iniciada. Aguardando rolagem do dado."),
  ]);

  const addLog = (type: GameLogType, message: string) => {
    setLogs((prev) => [createLogEntry(type, message), ...prev].slice(0, 50));
  };

  const lookup = useMemo(() => buildBoardLookup(BOARD_PLACES), []);

  const currentPawn = useMemo(
    () => pawns.find((pawn) => pawn.isCurrentPlayer) ?? pawns[0],
    [pawns]
  );

  const reachability = useMemo(() => {
    if (!currentPawn || diceValue === null) {
      return { tiles: new Set<string>(), places: new Set<string>() };
    }
    return computeReachableMoves(currentPawn, diceValue, pawns, BOARD_PLACES);
  }, [currentPawn, diceValue, pawns]);

  const rollDice = () => {
    const value = rollD6();
    setDiceValue(value);
    setStatusMessage(
      `Você tirou ${value} no dado. Escolha um tile destacado ou entre em um local ao alcance.`
    );
    addLog("dice", `${currentPawn?.name ?? "Você"} rolou ${value} no dado (1d6).`);
  };

  const moveToTile = (x: number, y: number) => {
    if (!currentPawn) return;

    setPawns((prev) =>
      prev.map((pawn) =>
        pawn.playerId === currentPawn.playerId
          ? { ...pawn, posX: x, posY: y, placeId: null }
          : pawn
      )
    );
    setDiceValue(null);
    setStatusMessage(`Peão movido para o tile (${x}, ${y}).`);
    addLog("move", `${currentPawn.name} andou até o tile (${x}, ${y}).`);
  };

  const enterPlace = (placeId: string) => {
    if (!currentPawn) return;

    const place = BOARD_PLACES.find((item) => item.id === placeId);
    const placeName = place?.name ?? placeId;
    setPawns((prev) =>
      prev.map((pawn) =>
        pawn.playerId === currentPawn.playerId
          ? { ...pawn, posX: null, posY: null, placeId }
          : pawn
      )
    );
    setDiceValue(null);
    setStatusMessage(`Você entrou em ${placeName}.`);
    addLog("move", `${currentPawn.name} entrou em ${placeName}.`);
  };

  const resetBoard = () => {
    setPawns(initialPawns.map((pawn) => ({ ...pawn })));
    setDiceValue(null);
    setStatusMessage("Tabuleiro reiniciado. Role o dado (1d6) para jogar.");
    setLogs([createLogEntry("system", "Tabuleiro reiniciado.")]);
  };

  return {
    places: BOARD_PLACES,
    lookup,
    pawns,
    currentPawn,
    diceValue,
    reachableTiles: reachability.tiles,
    enterablePlaces: reachability.places,
    statusMessage,
    logs,
    addLog,
    rollDice,
    moveToTile,
    enterPlace,
    resetBoard,
  };
}
