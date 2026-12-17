"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authApi, gamesApi, getErrorMessage } from "@/lib/api";
import { ROOM_CODE_LENGTH, ROOM_CODE_PATTERN, type MyGame } from "@/models";

/**
 * React controller for the authenticated home screen (`/`).
 * Handles room creation, room code validation/join, and session logout.
 */
export function useHomeController() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [myGames, setMyGames] = useState<MyGame[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    gamesApi.mine().then(
      (games) => {
        if (!cancelled) setMyGames(games);
      },
      () => {
        if (!cancelled) setMyGames([]);
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const createRoom = async () => {
    setError(null);
    setIsCreating(true);
    try {
      const room = await gamesApi.create();
      router.push(`/sala/${room.code}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setIsCreating(false);
    }
  };

  const joinRoom = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = roomCode.trim().toUpperCase();

    if (!ROOM_CODE_PATTERN.test(normalized)) {
      setError(
        `Informe um código de sala válido (${ROOM_CODE_LENGTH} letras ou números).`
      );
      return;
    }

    setError(null);
    setIsJoining(true);
    try {
      // Entra aqui para mostrar "sala cheia"/"não encontrada" ainda na home.
      const room = await gamesApi.join(normalized);
      router.push(`/sala/${room.code}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setIsJoining(false);
    }
  };

  const logout = async () => {
    setIsLoggingOut(true);
    try {
      await authApi.logout();
    } finally {
      router.replace("/login");
    }
  };

  return {
    myGames,
    roomCode,
    error,
    isCreating,
    isJoining,
    isLoggingOut,
    setRoomCode,
    createRoom,
    joinRoom,
    logout,
  };
}
