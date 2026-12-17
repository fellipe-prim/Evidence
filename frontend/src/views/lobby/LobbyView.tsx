"use client";

import Link from "next/link";
import type { Detective, User } from "@/models";
import { useLobbyController } from "@/controllers";

/** Resolves a detective's portrait URL, falling back to local `/detectives/<slug>.jpg` assets. */
function resolveDetectiveAvatar(
  detective: Pick<Detective, "slug" | "avatarUrl">
): string | null {
  if (detective.avatarUrl) return detective.avatarUrl;
  return detective.slug ? `/detectives/${detective.slug}.jpg` : null;
}

interface LobbyViewProps {
  roomCode: string;
  currentUser: User;
}

/**
 * Pure presentation view for the pre-match waiting room (`/sala/[code]`).
 * Allows each user to choose a unique detective skin before the match starts.
 */
export function LobbyView({ roomCode, currentUser }: LobbyViewProps) {
  const {
    room,
    players,
    localPlayer,
    detectives,
    ownerByDetectiveId,
    isHost,
    canStart,
    minPlayers,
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
  } = useLobbyController(roomCode, currentUser);

  if (!room) {
    return (
      <main className="flex min-h-screen flex-1 items-center justify-center bg-zinc-950 p-4 text-zinc-100">
        {loadError ? (
          <div className="max-w-sm space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6 text-center">
            <p className="text-sm text-red-200">{loadError}</p>
            <Link
              href="/"
              className="inline-block rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-zinc-500"
            >
              Voltar ao início
            </Link>
          </div>
        ) : (
          <p className="text-zinc-400">Entrando na sala...</p>
        )}
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 p-4 text-zinc-100 sm:p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Room header */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Sala de Espera • Evidence
            </p>
            <h1 className="text-xl font-bold text-zinc-50">
              Escolha sua skin de detetive
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-300">
              {players.length} / {room.maxPlayers} jogadores
            </span>

            <button
              type="button"
              onClick={copyRoomCode}
              className="cursor-pointer rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-2 font-mono text-xs font-bold tracking-widest text-amber-200 transition hover:bg-amber-400/20"
            >
              {room.code} • {copied ? "Copiado!" : "Copiar código"}
            </button>
          </div>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Detective skin picker */}
          <section className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5 lg:col-span-7">
            <div>
              <h2 className="text-base font-bold text-zinc-100">
                Skins de Detetive
              </h2>
              <p className="text-xs text-zinc-400">
                Cada jogador escolhe uma skin única para seu peão antes da
                partida começar.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {detectives.map((skin) => {
                const owner = ownerByDetectiveId.get(skin.id);
                const isMine = localPlayer?.detectiveId === skin.id;
                const isTakenByOther = Boolean(owner && !isMine);
                const avatarUrl = resolveDetectiveAvatar(skin);

                return (
                  <button
                    key={skin.id}
                    type="button"
                    disabled={isTakenByOther || isSaving}
                    onClick={() => selectDetective(skin.id)}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition ${isMine
                      ? "border-amber-400 bg-amber-400/15 ring-1 ring-amber-400/60"
                      : isTakenByOther
                        ? "cursor-not-allowed border-zinc-800 bg-zinc-950/50 opacity-55"
                        : "cursor-pointer border-zinc-800 bg-zinc-950 hover:border-zinc-600"
                      }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {/* Portrait slot showcasing the Disco Elysium-style detective skin */}
                      <div
                        className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 bg-zinc-900 shadow-md"
                        style={{
                          borderColor: skin.color,
                          backgroundImage: avatarUrl
                            ? `url('${avatarUrl}')`
                            : undefined,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                        }}
                      >
                        {!avatarUrl && (
                          <span
                            className="h-5 w-5 rounded-full border-2 border-white/80 shadow"
                            style={{ backgroundColor: skin.color }}
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-zinc-100">
                          {skin.name}
                        </p>
                        <p className="truncate text-[11px] text-zinc-400">
                          {isTakenByOther
                            ? `Em uso por ${owner?.username ?? "outro jogador"}`
                            : skin.description}
                        </p>
                        {skin.startPlace && (
                          <p className="truncate text-[10px] font-medium uppercase tracking-wide text-zinc-500">
                            Começa em: {skin.startPlace.name}
                          </p>
                        )}
                      </div>
                    </div>

                    {isMine && (
                      <span className="shrink-0 rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-zinc-950">
                        Sua skin
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {actionError && (
              <p className="rounded-lg border border-red-500/40 bg-red-950/50 px-3 py-2 text-xs text-red-200">
                {actionError}
              </p>
            )}
          </section>

          {/* Players list & room actions */}
          <aside className="space-y-4 lg:col-span-5">
            <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5">
              <h2 className="text-base font-bold text-zinc-100">
                Jogadores na Sala
              </h2>

              <div className="space-y-2">
                {players.map((player) => {
                  const isRoomHost = player.userId === room.hostUserId;
                  const isYou = player.userId === currentUser.id;
                  const playerAvatarUrl = resolveDetectiveAvatar(
                    player.detective
                  );
                  return (
                    <div
                      key={player.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 bg-zinc-900"
                          style={{
                            borderColor: player.detective.color,
                            backgroundImage: playerAvatarUrl
                              ? `url('${playerAvatarUrl}')`
                              : undefined,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }}
                        >
                          {!playerAvatarUrl && (
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-white/60"
                              style={{ backgroundColor: player.detective.color }}
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-zinc-100">
                            {player.username}
                            {isYou && (
                              <span className="ml-1.5 font-normal text-zinc-400">
                                (você)
                              </span>
                            )}
                          </p>
                          <p className="truncate text-[11px] text-zinc-400">
                            {player.detective.name}
                          </p>
                        </div>
                      </div>

                      {isRoomHost && (
                        <span className="shrink-0 rounded-md border border-amber-400/35 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                          Anfitrião
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="space-y-2.5 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5">
              {isHost ? (
                <>
                  <button
                    type="button"
                    disabled={!canStart || isStarting}
                    onClick={startGame}
                    className="w-full cursor-pointer rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {isStarting ? "Iniciando..." : "Iniciar Partida"}
                  </button>
                  {!canStart && (
                    <p className="text-center text-xs text-zinc-400">
                      Mínimo de {minPlayers} jogadores para iniciar.
                    </p>
                  )}
                </>
              ) : (
                <p className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-center text-xs text-zinc-400">
                  Aguardando o anfitrião iniciar a partida...
                </p>
              )}

              <button
                type="button"
                disabled={isLeaving}
                onClick={leaveRoom}
                className="w-full cursor-pointer rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-zinc-500 disabled:cursor-wait disabled:opacity-60"
              >
                {isLeaving ? "Saindo..." : "Sair da Sala"}
              </button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
