"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { detectivesApi, gamesApi, getErrorMessage } from "@/lib/api";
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
  const [room, setRoom] = useState<LobbyRoomState | null>(null);
  const [detectives, setDetectives] = useState<Detective[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [copied, setCopied] = useState(false);

  const changeSeq = useRef(0);
  const isLeavingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const poll = async () => {
      const seq = changeSeq.current;
      try {
        const next = await gamesApi.get(code);
        if (!cancelled && !isLeavingRef.current && seq === changeSeq.current) {
          setRoom(next);
        }
      } catch {}
      if (!cancelled) timer = setTimeout(poll, POLL_INTERVAL_MS);
    };

    Promise.all([gamesApi.join(code), detectivesApi.list()])
      .then(([joined, list]) => {
        if (cancelled) return;
        setRoom(joined);
        setDetectives(list);
        timer = setTimeout(poll, POLL_INTERVAL_MS);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(getErrorMessage(err));
      });

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [code]);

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

    changeSeq.current += 1;
    setIsSaving(true);
    setActionError(null);
    try {
      setRoom(await gamesApi.changeDetective(code, detectiveId));
    } catch (err) {
      setActionError(getErrorMessage(err));
      gamesApi.get(code).then(setRoom, () => undefined);
    } finally {
      setIsSaving(false);
    }
  };

  const copyRoomCode = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const startGame = async () => {
    if (!canStart || isStarting) return;
    changeSeq.current += 1;
    setIsStarting(true);
    setActionError(null);
    try {
      setRoom(await gamesApi.start(code));
    } catch (err) {
      setActionError(getErrorMessage(err));
      setIsStarting(false);
    }
  };

  const leaveRoom = async () => {
    isLeavingRef.current = true;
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
