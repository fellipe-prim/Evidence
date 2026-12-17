"use client";

import Link from "next/link";
import type { User } from "@/models";
import { useHomeController } from "@/controllers";
import { MyGamesSection } from "./MyGamesSection";

interface HomeViewProps {
  currentUser: User;
}

/**
 * Pure presentation view for the authenticated home hub (`/`).
 * Lets players create a new match room, join via code, or sign out.
 */
export function HomeView({ currentUser }: HomeViewProps) {
  const {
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
  } = useHomeController();

  return (
    <div className="min-h-screen bg-zinc-950 p-4 text-zinc-100 sm:p-6">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Top bar with authenticated user */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Evidence • Investigação Multiplayer
            </p>
            <h1 className="text-xl font-bold text-zinc-50">
              Olá, {currentUser.username}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {currentUser.isGuest && (
              <span className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-zinc-400">
                Convidado
              </span>
            )}
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={logout}
              className="cursor-pointer rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-500 disabled:opacity-50"
            >
              {isLoggingOut ? "Saindo..." : "Sair"}
            </button>
          </div>
        </header>

        {/* Main actions: Create Room & Join Room */}
        <main className="grid gap-6 md:grid-cols-2">
          <section className="flex flex-col justify-between space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Anfitrião
              </p>
              <h2 className="text-lg font-bold text-zinc-100">
                Criar Nova Sala
              </h2>
              <p className="text-xs leading-relaxed text-zinc-400">
                Gere um código exclusivo para convidar seus amigos, escolher sua
                skin de detetive no lobby e iniciar a investigação.
              </p>
            </div>

            <button
              type="button"
              disabled={isCreating}
              onClick={createRoom}
              className="w-full cursor-pointer rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60"
            >
              {isCreating ? "Criando sala..." : "Criar Sala"}
            </button>
          </section>

          <section className="flex flex-col justify-between space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Participar
              </p>
              <h2 className="text-lg font-bold text-zinc-100">
                Entrar por Código
              </h2>
              <p className="text-xs leading-relaxed text-zinc-400">
                Recebeu um código de sala de um amigo? Digite abaixo para entrar
                no lobby da partida.
              </p>
            </div>

            <form onSubmit={joinRoom} className="space-y-3">
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="Ex.: A7K9P2"
                maxLength={6}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 font-mono text-sm uppercase tracking-widest text-amber-200 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
              />

              {error && (
                <p className="rounded-lg border border-red-500/40 bg-red-950/50 px-3 py-2 text-xs text-red-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isJoining}
                className="w-full cursor-pointer rounded-xl border border-amber-400/50 bg-amber-400/15 px-4 py-3 text-sm font-bold text-amber-200 transition hover:bg-amber-400/25 disabled:cursor-wait disabled:opacity-60"
              >
                {isJoining ? "Entrando..." : "Entrar na Sala"}
              </button>
            </form>
          </section>
        </main>

        <MyGamesSection games={myGames} />

        {/* Dev shortcut to jump directly into the board */}
        <footer className="flex justify-center">
          <Link
            href="/jogo/DEMO"
            className="text-xs text-zinc-500 underline underline-offset-4 transition hover:text-amber-300"
          >
            Atalho de teste: abrir tabuleiro direto (/jogo/DEMO)
          </Link>
        </footer>
      </div>
    </div>
  );
}
