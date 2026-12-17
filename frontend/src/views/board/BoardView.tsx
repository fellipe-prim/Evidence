"use client";

import { useState } from "react";
import Link from "next/link";
import { BOARD_GRID_SIZE, ResponseResult, type Card, type DoorDirection } from "@/models";
import { coordKey, useCountdown, useGameController, type BoardPawn } from "@/controllers";
import { GameLogView } from "@/views/game/GameLogView";
import { GameOverModal } from "@/views/game/GameOverModal";
import { HistoryModal } from "@/views/game/HistoryModal";
import { LeaveGameModal } from "@/views/game/LeaveGameModal";
import { HypothesisModal, type HypothesisSelection } from "@/views/game/HypothesisModal";
import { RefutationModal } from "@/views/game/RefutationModal";
import { SuggestionPanel } from "@/views/game/SuggestionPanel";
import { HandView } from "@/views/hand/HandView";
import { NotebookView } from "@/views/notebook/NotebookView";

/** U+FE0E forces text presentation: without it ◀ ▶ render as emoji on Windows. */
const AUTO_PASS_SECONDS = 8;

const DOOR_ARROWS: Record<DoorDirection, string> = {
  up: "▲\uFE0E",
  down: "▼\uFE0E",
  left: "◀\uFE0E",
  right: "▶\uFE0E",
};

/** Top-down board texture paths stored under `public/board/`. */
const PLACE_TEXTURES: Record<string, string> = {
  restaurante: "/board/restaurante.jpg",
  hotel: "/board/hotel.jpg",
  hospital: "/board/hospital.jpg",
  banco: "/board/banco.jpg",
  floricultura: "/board/floricultura.jpg",
  prefeitura: "/board/prefeitura.jpg",
  mansao: "/board/mansao.jpg",
  cemiterio: "/board/cemiterio.jpg",
  estacao: "/board/estacao.jpg",
  boate: "/board/boate.jpg",
  praca: "/board/praca.jpg",
};

/** Precomputed list of all grid coordinates (row-major). */
const ALL_GRID_COORDS = Array.from(
  { length: BOARD_GRID_SIZE * BOARD_GRID_SIZE },
  (_, index) => ({
    x: index % BOARD_GRID_SIZE,
    y: Math.floor(index / BOARD_GRID_SIZE),
  })
);

function pawnHighlight(pawn: BoardPawn): string {
  const faded = pawn.isEliminated ? "opacity-40 grayscale" : "";
  if (pawn.isResponding) return `animate-pulse ring-2 ring-sky-400 ${faded}`;
  if (pawn.isCurrentPlayer) return "ring-2 ring-yellow-400";
  if (pawn.isWinner) return "ring-2 ring-emerald-400";
  return faded;
}

interface BoardViewProps {
  /** Match room code (also displayed in the top bar). */
  roomCode: string;
}

/**
 * Pure presentation view for the 27x27 city board.
 * Delegates game state, movement rules and turn actions to `useGameController`.
 */
export function BoardView({ roomCode }: BoardViewProps) {
  const {
    state,
    places,
    lookup,
    pawns,
    cards,
    hand,
    knownCardIds,
    suggestion,
    myPlaceCard,
    logs,
    history,
    reachableTiles,
    enterablePlaces,
    statusMessage,
    loadError,
    actionError,
    canRoll,
    canEndTurn,
    canSuggest,
    canAccuse,
    canAbandon,
    isLeaving,
    isRefuting,
    gameOver,
    autoPassKey,
    rollDice,
    moveToTile,
    enterPlace,
    endTurn,
    suggest,
    accuse,
    abandon,
    respond,
  } = useGameController(roomCode);

  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isAccusing, setIsAccusing] = useState(false);
  const [isEliminationDismissed, setIsEliminationDismissed] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);
  const autoPassIn = useCountdown(autoPassKey, AUTO_PASS_SECONDS, isAccusing, endTurn);

  const handleAccuse = async (selection: HypothesisSelection) => {
    const ok = await accuse(
      selection.suspectCardId,
      selection.weaponCardId,
      selection.placeCardId
    );
    if (ok) setIsAccusing(false);
  };

  const showGameOver =
    gameOver !== null &&
    !isRefuting &&
    !(gameOver.outcome === "eliminated" && isEliminationDismissed);

  const handleSuggest = async (selection: HypothesisSelection) => {
    const ok = await suggest(selection.suspectCardId, selection.weaponCardId);
    if (ok) setIsSuggesting(false);
  };

  const handleRefutation = (result: ResponseResult, shownCard?: Card) => {
    if (result === ResponseResult.Showed && shownCard) respond(shownCard.id);
  };

  if (!state) {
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
          <p className="text-zinc-400">Carregando partida...</p>
        )}
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 p-4 text-zinc-100 sm:p-6">
      <div className="mx-auto max-w-[1440px] space-y-5">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                Evidence • Grid {BOARD_GRID_SIZE}×{BOARD_GRID_SIZE}
              </p>
              <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                #{state.code}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <h1 className="text-lg font-bold text-zinc-50 sm:text-xl">
                Tabuleiro da Cidade
              </h1>
              <Link
                href="/"
                className="text-xs text-zinc-400 underline underline-offset-4 transition hover:text-amber-300"
              >
                Início
              </Link>
              {canAbandon && (
                <button
                  type="button"
                  onClick={() => setIsLeaveOpen(true)}
                  className="cursor-pointer text-xs text-red-300/80 underline underline-offset-4 transition hover:text-red-300"
                >
                  Sair da partida
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={!canRoll}
              onClick={rollDice}
              className="cursor-pointer rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 shadow transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              🎲 Rolar Dado (1d6)
            </button>
            <button
              type="button"
              disabled={!canEndTurn}
              onClick={endTurn}
              className="cursor-pointer rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {autoPassIn === null ? "Passar a Vez" : `Passar a Vez (${autoPassIn}s)`}
            </button>
            <button
              type="button"
              disabled={!canSuggest}
              onClick={() => setIsSuggesting(true)}
              title={
                myPlaceCard
                  ? `Dar palpite em ${myPlaceCard.name}`
                  : "Entre em um local para dar palpite"
              }
              className="cursor-pointer rounded-xl border border-amber-400/50 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Fazer Palpite
            </button>
            <button
              type="button"
              disabled={!canAccuse}
              onClick={() => setIsAccusing(true)}
              title="Acusação final: se errar, você é eliminado"
              className="cursor-pointer rounded-xl border border-red-500/50 bg-red-600/20 px-3.5 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-600/35 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Acusar
            </button>
          </div>
        </header>

        {actionError && (
          <p className="rounded-xl border border-red-500/40 bg-red-950/50 px-4 py-2.5 text-xs text-red-200">
            {actionError}
          </p>
        )}

        {/* Main area: Board + Side inspector */}
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* 27x27 City Board + Private Hand */}
          <div className="flex flex-col items-center gap-4 lg:col-span-9">
            <div
              className="relative grid aspect-square w-full max-w-[960px] select-none overflow-hidden rounded-2xl border-[6px] border-zinc-900 bg-stone-900 shadow-2xl"
              style={{
                gridTemplateColumns: `repeat(${BOARD_GRID_SIZE}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${BOARD_GRID_SIZE}, minmax(0, 1fr))`,
                backgroundImage: "url('/board/street-tile.jpg')",
                backgroundSize: "140px 140px",
              }}
            >
              {/* Street tiles (excluding cells occupied by buildings) */}
              {ALL_GRID_COORDS.map(({ x, y }) => {
                const key = coordKey(x, y);
                if (lookup.blockedCells.has(key)) return null;

                const doorPlaceId = lookup.doorToPlace.get(key);
                const isDoor = doorPlaceId !== undefined;
                const doorPlaceName = places.find((place) => place.id === doorPlaceId)?.name;
                const doorDirection = lookup.doorDirections.get(key);
                const isReachable = reachableTiles.has(key);
                const pawnHere = pawns.find(
                  (pawn) =>
                    !pawn.hasLeft &&
                    pawn.placeId === null &&
                    pawn.posX === x &&
                    pawn.posY === y
                );

                let tileClasses =
                  "relative flex items-center justify-center border transition-colors ";

                if (isDoor && isReachable) {
                  tileClasses +=
                    "cursor-pointer border-amber-500 bg-yellow-300/75 shadow-[inset_0_0_0_2px_#854d0e]";
                } else if (isReachable) {
                  tileClasses +=
                    "cursor-pointer border-sky-400 bg-sky-400/55 hover:bg-sky-300/75";
                } else if (isDoor) {
                  tileClasses += "border-amber-500/80 bg-amber-300/45";
                } else {
                  tileClasses += "border-stone-950/35 bg-stone-950/10";
                }

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!isReachable}
                    onClick={() => isReachable && moveToTile(x, y)}
                    title={
                      isDoor
                        ? `${isReachable ? "Entrar em" : "Entrada de"} ${doorPlaceName}`
                        : `Rua (${x}, ${y})`
                    }
                    className={tileClasses}
                    style={{
                      gridColumn: `${x + 1} / span 1`,
                      gridRow: `${y + 1} / span 1`,
                    }}
                  >
                    {pawnHere ? (
                      <span
                        title={pawnHere.name}
                        className={`z-10 h-[74%] w-[74%] rounded-full border-2 border-white shadow-md ${pawnHighlight(pawnHere)}`}
                        style={{ backgroundColor: pawnHere.color }}
                      />
                    ) : isDoor ? (
                      <span className="text-[9px] leading-none text-amber-950 drop-shadow">
                        {doorDirection ? DOOR_ARROWS[doorDirection] : "◆"}
                      </span>
                    ) : null}
                  </button>
                );
              })}

              {/* City places + Central Plaza */}
              {places.map((place) => {
                const canEnter = enterablePlaces.has(place.id);
                const pawnsInside = pawns.filter(
                  (pawn) => !pawn.hasLeft && pawn.placeId === place.id
                );
                const texture = PLACE_TEXTURES[place.id];

                return (
                  <button
                    key={place.id}
                    type="button"
                    disabled={!canEnter}
                    onClick={() => canEnter && enterPlace(place.id)}
                    className={`relative z-[3] flex flex-col items-center justify-end overflow-hidden rounded-md border-2 p-1.5 text-center shadow-lg transition ${
                      canEnter
                        ? "z-[6] cursor-pointer border-yellow-300 ring-2 ring-yellow-400 hover:scale-[1.015]"
                        : "border-zinc-950/80"
                    }`}
                    style={{
                      gridColumn: `${place.x1 + 1} / ${place.x2 + 2}`,
                      gridRow: `${place.y1 + 1} / ${place.y2 + 2}`,
                      backgroundColor: "#27272a",
                      backgroundImage: texture ? `url('${texture}')` : undefined,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  >
                    {/* Subtle gradient for label readability over textured art */}
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                    {pawnsInside.length > 0 && (
                      <div className="relative z-10 mb-auto mt-1 flex items-center gap-1">
                        {pawnsInside.map((pawn) => (
                          <span
                            key={pawn.playerId}
                            title={pawn.name}
                            className={`h-4 w-4 rounded-full border-2 border-white shadow-md ${pawnHighlight(pawn)}`}
                            style={{ backgroundColor: pawn.color }}
                          />
                        ))}
                      </div>
                    )}

                    {canEnter && (
                      <span className="relative z-10 mb-1 rounded-full bg-yellow-300 px-2 py-0.5 text-[10px] font-bold text-zinc-950 shadow">
                        Entrar
                      </span>
                    )}

                    <span className="relative z-10 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-bold leading-tight text-amber-50 backdrop-blur-[1px] sm:text-xs">
                      {place.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {suggestion && (
              <SuggestionPanel
                key={suggestion.id}
                suggestion={suggestion}
                players={state.players}
                myPlayerId={state.me.playerId}
              />
            )}

            <HandView cards={hand} />
          </div>

          {/* Side status & coordinate mirror */}
          <aside className="space-y-4 lg:col-span-3">
            <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-zinc-100">
                  Turno {state.turnNumber}
                </h2>
                <span className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
                  1d6: {state.diceValue ?? "—"}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-zinc-400">
                {statusMessage}
              </p>

              <ol className="space-y-1.5">
                {pawns.map((pawn) => (
                  <li
                    key={pawn.playerId}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                      pawn.isCurrentPlayer
                        ? "border-amber-400/60 bg-amber-400/10"
                        : "border-zinc-800 bg-zinc-950"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-white/60"
                        style={{ backgroundColor: pawn.color }}
                      />
                      <span
                        className={`truncate font-semibold ${
                          pawn.isEliminated ? "text-zinc-500 line-through" : "text-zinc-100"
                        }`}
                      >
                        {pawn.name}
                        {pawn.isMe && (
                          <span className="ml-1 font-normal text-zinc-400">
                            (você)
                          </span>
                        )}
                      </span>
                    </span>
                    {pawn.isCurrentPlayer && (
                      <span className="shrink-0 text-[10px] font-bold uppercase text-amber-300">
                        Vez
                      </span>
                    )}
                    {pawn.isWinner && (
                      <span className="shrink-0 text-[10px] font-bold uppercase text-emerald-300">
                        Venceu
                      </span>
                    )}
                    {pawn.hasLeft ? (
                      <span className="shrink-0 text-[10px] font-bold uppercase text-zinc-500">
                        Saiu
                      </span>
                    ) : (
                      pawn.isEliminated &&
                      !pawn.isWinner && (
                        <span className="shrink-0 text-[10px] font-bold uppercase text-red-400">
                          Eliminado
                        </span>
                      )
                    )}
                    {pawn.isAway && !pawn.isEliminated && (
                      <span
                        title="Sem sinal há mais de 1 minuto: o jogo age por ele"
                        className="shrink-0 text-[10px] font-bold uppercase text-orange-300"
                      >
                        Ausente
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </section>

            <NotebookView
              key={state.me.playerId}
              cards={cards}
              roomCode={state.code}
              gamePlayerId={state.me.playerId}
              knownCardIds={knownCardIds}
            />

            <GameLogView entries={logs} onOpenHistory={() => setIsHistoryOpen(true)} />

            <section className="space-y-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 text-xs text-zinc-400">
              <h3 className="text-sm font-bold text-zinc-100">Legenda</h3>
              <p>
                <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#cfc3ae] align-middle" />
                Tile de rua (1 passo do dado)
              </p>
              <p>
                <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-amber-300 align-middle" />
                Entrada de local ({Object.values(DOOR_ARROWS).join(" ")})
              </p>
              <p>
                <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-sky-400 align-middle" />
                Tile alcançável no turno
              </p>
            </section>
          </aside>
        </div>
      </div>

      {isSuggesting && (
        <HypothesisModal
          mode="suggestion"
          cards={cards}
          lockedPlaceCard={myPlaceCard}
          onClose={() => setIsSuggesting(false)}
          onSubmit={handleSuggest}
        />
      )}

      {isAccusing && (
        <HypothesisModal
          mode="accusation"
          cards={cards}
          onClose={() => setIsAccusing(false)}
          onSubmit={handleAccuse}
        />
      )}

      {showGameOver && gameOver && (
        <GameOverModal
          outcome={gameOver.outcome}
          winnerName={gameOver.winnerName}
          solutionCards={gameOver.solutionCards}
          onContinueSpectating={() => setIsEliminationDismissed(true)}
        />
      )}

      {isHistoryOpen && (
        <HistoryModal entries={history} onClose={() => setIsHistoryOpen(false)} />
      )}

      {isLeaveOpen && (
        <LeaveGameModal
          isLeaving={isLeaving}
          onConfirm={abandon}
          onClose={() => setIsLeaveOpen(false)}
        />
      )}

      {isRefuting && suggestion && (
        <RefutationModal
          authorName={
            state.players.find((player) => player.id === suggestion.playerId)?.username ?? "?"
          }
          suggestedCards={[suggestion.suspect, suggestion.weapon, suggestion.place]}
          playerHand={hand}
          onRespond={handleRefutation}
        />
      )}
    </div>
  );
}
