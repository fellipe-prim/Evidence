"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";

/** Generates a temporary 5-character room code until `POST /api/games` is ready. */
function generateMockRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

/**
 * React controller for the authenticated home screen (`/`).
 * Handles room creation, room code validation/join, and session logout.
 */
export function useHomeController() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const createRoom = () => {
    setError(null);
    const code = generateMockRoomCode();
    router.push(`/sala/${code}`);
  };

  const joinRoom = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = roomCode.trim().toUpperCase();

    if (!/^[A-Z0-9]{4,8}$/.test(normalized)) {
      setError("Informe um código de sala válido (4 a 8 letras ou números).");
      return;
    }

    setError(null);
    router.push(`/sala/${normalized}`);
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
    roomCode,
    error,
    isLoggingOut,
    setRoomCode,
    createRoom,
    joinRoom,
    logout,
  };
}
