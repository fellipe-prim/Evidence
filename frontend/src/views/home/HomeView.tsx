"use client";

import { useState } from "react";
import type { User } from "@/models";
import { useHomeController } from "@/controllers";
import { EvidenceLogoMark } from "@/views/brand/EvidenceLogo";
import { AboutModal } from "./AboutModal";
import {
  DETECTIVE_DOSSIERS,
  DetectiveDossierModal,
  type DetectiveDossier,
} from "./DetectiveDossierModal";
import { MyGamesSection } from "./MyGamesSection";

const HOW_TO_PLAY = [
  {
    step: "01",
    title: "Explore a Cidade",
    description:
      "Role o dado (1d6), percorra as ruas do tabuleiro e entre nos 11 locais da cidade para investigar.",
  },
  {
    step: "02",
    title: "Dê Palpites e Anote",
    description:
      "Dentro de um local, sugira um Suspeito e uma Arma. Quem tiver uma das cartas revela em segredo no envelope.",
  },
  {
    step: "03",
    title: "Acusação Final",
    description:
      "Descubra as 3 cartas do crime (Suspeito, Arma e Local) e acuse para vencer — mas atenção: errar elimina você.",
  },
] as const;

interface HomeViewProps {
  currentUser: User;
}

/**
 * Pure presentation view for the authenticated home hub (`/`).
 * Lets players create a new match room, join via code, review active matches, or sign out.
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

  const [selectedDetective, setSelectedDetective] =
    useState<DetectiveDossier | null>(null);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  return (
    <div
      className="min-h-dvh p-4 text-[#f3ead8] sm:p-6"
      style={{
        background:
          "radial-gradient(circle at center, #251d17 0%, #100d0b 75%)",
      }}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top bar with brand and authenticated user */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-400/25 bg-[#14100d]/95 px-5 py-4 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-3.5">
            <EvidenceLogoMark className="h-12 w-12 shrink-0 drop-shadow-[0_4px_12px_rgba(212,162,76,0.25)]" />
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300/80">
                Evidence • Investigação Multiplayer
              </p>
              <h1 className="font-serif text-xl font-bold text-[#f5ebd6]">
                Olá, {currentUser.username}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="hidden rounded-lg border border-amber-400/20 bg-black/50 px-2.5 py-1 font-mono text-[11px] text-amber-200/80 sm:inline-block">
              8 Suspeitos • 8 Armas • 11 Locais • 3–6 jogadores
            </span>
            {currentUser.isGuest && (
              <span className="rounded-lg border border-stone-700 bg-black/50 px-2.5 py-1 text-[11px] font-medium text-stone-400">
                Convidado
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              title="Sobre nós"
              aria-label="Sobre nós"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-amber-400/35 bg-black/50 font-mono text-sm font-bold text-amber-300 transition hover:border-amber-300 hover:bg-amber-400/15"
            >
              ?
            </button>
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={logout}
              className="cursor-pointer rounded-xl border border-stone-700 bg-black/50 px-3.5 py-2 text-xs font-semibold text-stone-300 transition hover:border-amber-400/50 hover:text-amber-200 disabled:opacity-50"
            >
              {isLoggingOut ? "Saindo..." : "Sair"}
            </button>
          </div>
        </header>

        {/* Main actions: Create Room & Join Room */}
        <main className="grid gap-5 md:grid-cols-2">
          <section className="flex flex-col justify-between space-y-5 rounded-2xl border border-amber-400/25 bg-[#14100d]/95 p-6 shadow-xl">
            <div className="space-y-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-300">
                Anfitrião
              </p>
              <h2 className="font-serif text-xl font-bold text-[#f5ebd6]">
                Criar Nova Sala
              </h2>
              <p className="text-xs leading-relaxed text-stone-400">
                Gere um código exclusivo para convidar seus amigos, escolher sua
                skin de detetive no lobby e iniciar a investigação.
              </p>
            </div>

            <button
              type="button"
              disabled={isCreating}
              onClick={createRoom}
              className="w-full cursor-pointer rounded-xl bg-[#d4a24c] px-4 py-3 text-sm font-bold text-stone-950 shadow-lg transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60"
            >
              {isCreating ? "Criando sala..." : "Criar Sala"}
            </button>
          </section>

          <section className="flex flex-col justify-between space-y-5 rounded-2xl border border-amber-400/25 bg-[#14100d]/95 p-6 shadow-xl">
            <div className="space-y-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-sky-300">
                Participar
              </p>
              <h2 className="font-serif text-xl font-bold text-[#f5ebd6]">
                Entrar por Código
              </h2>
              <p className="text-xs leading-relaxed text-stone-400">
                Recebeu um código de sala de um amigo? Digite abaixo para entrar
                no lobby da partida.
              </p>
            </div>

            <form onSubmit={joinRoom} className="space-y-3">
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="EX.: A7K9P2"
                maxLength={6}
                className="w-full rounded-xl border border-stone-700/80 bg-black/55 px-3.5 py-2.5 font-mono text-sm uppercase tracking-widest text-amber-200 placeholder:text-stone-500 transition focus:border-amber-400/70 focus:outline-none focus:ring-1 focus:ring-amber-400/35"
              />

              {error && (
                <p className="rounded-xl border border-red-500/40 bg-red-950/60 px-3 py-2 text-xs text-red-200">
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

        {/* Detective roster showcase */}
        <section className="space-y-4 rounded-2xl border border-amber-400/20 bg-[#14100d]/90 p-6 shadow-xl">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-300/80">
                Elenco do Caso
              </p>
              <h2 className="font-serif text-lg font-bold text-[#f5ebd6]">
                Escolha seu Detetive no Lobby
              </h2>
            </div>
            <span className="font-mono text-[11px] text-stone-400">
              Clique para abrir a ficha
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {DETECTIVE_DOSSIERS.map((detective) => (
              <button
                key={detective.slug}
                type="button"
                onClick={() => setSelectedDetective(detective)}
                className="group cursor-pointer overflow-hidden rounded-xl border border-stone-800 bg-black/50 text-left transition hover:border-amber-400/60 hover:shadow-[0_0_20px_rgba(212,162,76,0.18)]"
              >
                <div
                  className="relative aspect-[3/4] w-full bg-stone-900 bg-cover bg-center transition duration-300 group-hover:scale-[1.03]"
                  style={{
                    backgroundImage: `url('/detectives/${detective.slug}.jpg')`,
                  }}
                >
                  <span
                    className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border border-white/80 shadow"
                    style={{ backgroundColor: detective.color }}
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-2.5 pb-2 pt-6">
                    <p className="font-serif text-[11px] font-bold leading-tight text-[#f5ebd6]">
                      {detective.name}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Active & past matches */}
        <MyGamesSection games={myGames} />

        {/* Quick rules */}
        <section className="space-y-4 rounded-2xl border border-amber-400/20 bg-[#14100d]/90 p-6 shadow-xl">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-300/80">
              Manual do Investigador
            </p>
            <h2 className="font-serif text-lg font-bold text-[#f5ebd6]">
              Como Jogar
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {HOW_TO_PLAY.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-stone-800/90 bg-black/40 p-4"
              >
                <span className="font-mono text-xs font-bold text-amber-300">
                  {item.step}
                </span>
                <h3 className="mt-1 font-serif text-sm font-bold text-[#f5ebd6]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {selectedDetective && (
        <DetectiveDossierModal
          detective={selectedDetective}
          onClose={() => setSelectedDetective(null)}
          onSelect={setSelectedDetective}
        />
      )}

      {isAboutOpen && <AboutModal onClose={() => setIsAboutOpen(false)} />}
    </div>
  );
}
