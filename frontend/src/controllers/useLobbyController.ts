"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { detectivesApi, gamesApi } from "@/lib/api";
import { useSyncedResource } from "@/lib/useSyncedResource";
import {
  GameStatus,
  type Detective,
  type LobbyPlayer,
  type LobbyRoomState,
  type User,
} from "@/models";

export type { LobbyPlayer, LobbyRoomState } from "@/models";

export const MIN_PLAYERS_TO_START = 3;

/** How often the lobby re-reads the room until the WebSocket sync exists. */
const POLL_INTERVAL_MS = 3000;

/**
 * React controller managing lobby room state, unique detective skin selection,
 * room code sharing, and match start rules.
 *
 * On mount it joins the room (idempotent: a player already in it just gets the
 * room back) and loads the detectives from the API, then polls the room.
 */
export function useLobbyController(roomCode: string, currentUser: User) {
  const router = useRouter();
  const code = roomCode.toUpperCase();
  const [detectives, setDetectives] = useState<Detective[]>([]);
  const [isLeaving, setIsLeaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const {
    data: room,
    loadError,
    actionError,
    pendingAction,
    run,
    stop,
  } = useSyncedResource<LobbyRoomState>({
    key: code,
    intervalMs: POLL_INTERVAL_MS,
    load: async () => {
      const [joined, list] = await Promise.all([
        gamesApi.join(code),
        detectivesApi.list(),
      ]);
      setDetectives(list);
      return joined;
    },
    refresh: () => gamesApi.get(code),
  });

  useEffect(() => {
    if (room?.status === GameStatus.InProgress) {
      router.replace(`/jogo/${room.code}`);
    }
  }, [room?.status, room?.code, router]);

  const players = useMemo(() => room?.players ?? [], [room]);

  const localPlayer = useMemo(
    () => players.find((player) => player.userId === currentUser.id) ?? null,
    [players, currentUser.id],
  );

  const isHost = room?.hostUserId === currentUser.id;
  const canStart = isHost && players.length >= MIN_PLAYERS_TO_START;
  const isSaving = pendingAction === "detective";
  const isStarting =
    pendingAction === "start" || room?.status === GameStatus.InProgress;

  /** Maps each taken `detectiveId` to the lobby player holding it. */
  const ownerByDetectiveId = useMemo(() => {
    const map = new Map<number, LobbyPlayer>();
    for (const player of players) {
      map.set(player.detectiveId, player);
    }
    return map;
  }, [players]);

  const selectDetective = async (detectiveId: number) => {
    if (!room || room.status !== GameStatus.Waiting || !localPlayer) return;
    if (isSaving || localPlayer.detectiveId === detectiveId) return;

    const owner = ownerByDetectiveId.get(detectiveId);
    if (owner && owner.userId !== currentUser.id) return;

    await run("detective", () => gamesApi.changeDetective(code, detectiveId));
  };

  const copyRoomCode = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const startGame = async () => {
    if (!canStart || isStarting) return;
    await run("start", () => gamesApi.start(code));
  };

  const leaveRoom = async () => {
    stop();
    setIsLeaving(true);
    try {
      await gamesApi.leave(code);
    } catch {}
    router.push("/");
  };

  return {
    room,
    players,
    localPlayer,
    detectives,
    ownerByDetectiveId,
    isHost,
    canStart,
    minPlayers: MIN_PLAYERS_TO_START,
    copied,
    loadError,
    actionError,
    isSaving,
    isLeaving,
    isStarting,
    selectDetective,
    copyRoomCode,
    startGame,
    leaveRoom,
  };
}
