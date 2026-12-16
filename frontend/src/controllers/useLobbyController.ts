"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GameStatus,
  MOCK_DETECTIVES,
  type Detective,
  type User,
} from "@/models";

export const MIN_PLAYERS_TO_START = 3;

/** Participant state inside the pre-match lobby, paired with a chosen Detective skin. */
export interface LobbyPlayer {
  id: number;
  userId: number;
  username: string;
  detectiveId: number;
  detective: Detective;
  turnOrder: number;
}

export interface LobbyRoomState {
  code: string;
  status: GameStatus;
  hostUserId: number;
  maxPlayers: number;
  players: LobbyPlayer[];
}

function buildInitialLobbyState(
  code: string,
  currentUser: User,
  detectives: Detective[]
): LobbyRoomState {
  const localPlayer: LobbyPlayer = {
    id: 1,
    userId: currentUser.id,
    username: currentUser.username,
    detectiveId: detectives[0].id,
    detective: detectives[0],
    turnOrder: 1,
  };

  /** Mock peers used until real-time lobby sync is connected to NestJS. */
  const mockPlayers: LobbyPlayer[] = [
    {
      id: 2,
      userId: -1,
      username: "Ana (Mock)",
      detectiveId: detectives[1].id,
      detective: detectives[1],
      turnOrder: 2,
    },
    {
      id: 3,
      userId: -2,
      username: "Lucas (Mock)",
      detectiveId: detectives[2].id,
      detective: detectives[2],
      turnOrder: 3,
    },
  ];

  return {
    code: code.toUpperCase(),
    status: GameStatus.Waiting,
    hostUserId: currentUser.id,
    maxPlayers: 6,
    players: [localPlayer, ...mockPlayers],
  };
}

/**
 * React controller managing lobby room state, unique detective skin selection,
 * room code sharing, and match start rules.
 */
export function useLobbyController(
  roomCode: string,
  currentUser: User,
  detectives: Detective[] = MOCK_DETECTIVES
) {
  const router = useRouter();
  const [room, setRoom] = useState<LobbyRoomState>(() =>
    buildInitialLobbyState(roomCode, currentUser, detectives)
  );
  const [copied, setCopied] = useState(false);

  const localPlayer = useMemo(
    () => room.players.find((player) => player.userId === currentUser.id) ?? null,
    [room.players, currentUser.id]
  );

  const isHost = room.hostUserId === currentUser.id;
  const canStart = isHost && room.players.length >= MIN_PLAYERS_TO_START;

  /** Maps each taken `detectiveId` to the lobby player holding it. */
  const ownerByDetectiveId = useMemo(() => {
    const map = new Map<number, LobbyPlayer>();
    for (const player of room.players) {
      map.set(player.detectiveId, player);
    }
    return map;
  }, [room.players]);

  const selectDetective = (detectiveId: number) => {
    if (room.status !== GameStatus.Waiting || !localPlayer) return;

    const owner = ownerByDetectiveId.get(detectiveId);
    if (owner && owner.userId !== currentUser.id) return;

    const chosenDetective = detectives.find((item) => item.id === detectiveId);
    if (!chosenDetective) return;

    setRoom((prev) => ({
      ...prev,
      players: prev.players.map((player) =>
        player.userId === currentUser.id
          ? {
              ...player,
              detectiveId: chosenDetective.id,
              detective: chosenDetective,
            }
          : player
      ),
    }));
  };

  const copyRoomCode = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    await navigator.clipboard.writeText(room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const startGame = () => {
    if (!canStart) return;
    router.push(`/jogo/${room.code}`);
  };

  const leaveRoom = () => {
    router.push("/");
  };

  return {
    room,
    players: room.players,
    localPlayer,
    detectives,
    ownerByDetectiveId,
    isHost,
    canStart,
    minPlayers: MIN_PLAYERS_TO_START,
    copied,
    selectDetective,
    copyRoomCode,
    startGame,
    leaveRoom,
  };
}
