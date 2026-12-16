"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BOARD_GRID_SIZE,
  CardType,
  ResponseResult,
  type Card,
  type DoorDirection,
} from "@/models";
import { coordKey, MOCK_CARDS, useBoardController } from "@/controllers";
import {
  HypothesisModal,
  type HypothesisMode,
  type HypothesisSelection,
} from "@/views/game/HypothesisModal";
import { RefutationModal } from "@/views/game/RefutationModal";
import { GameLogView } from "@/views/game/GameLogView";
import {
  GameOverModal,
  type GameOverOutcome,
} from "@/views/game/GameOverModal";
import { HandView } from "@/views/hand/HandView";
import { NotebookView } from "@/views/notebook/NotebookView";

const DOOR_ARROWS: Record<DoorDirection, string> = {
  up: "▲",
  down: "▼",
  left: "◀",
  right: "▶",
};

/** Temporary mock hand until cards are dealt by the NestJS backend. */
const MOCK_PLAYER_HAND = [
  MOCK_CARDS[0], // Médica
  MOCK_CARDS[8], // Pé de Cabra
  MOCK_CARDS[16], // Restaurante
  MOCK_CARDS[26], // Praça Central
];

/** Sample incoming suggestion used to preview the refutation modal locally. */
const MOCK_INCOMING_SUGGESTION = [MOCK_CARDS[0], MOCK_CARDS[7], MOCK_CARDS[12]];

/** Temporary mock solution envelope used to test victory/elimination locally. */
const MOCK_SOLUTION_CARDS = [MOCK_CARDS[1], MOCK_CARDS[7], MOCK_CARDS[21]];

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

interface BoardViewProps {
  /** Optional match room code displayed in the top bar. */
  roomCode?: string;
}

/**
 * Pure presentation view for the 27x27 city board.
 * Delegates all movement rules and state updates to `useBoardController`.
 */
export function BoardView({ roomCode }: BoardViewProps) {
  const {
    places,
    lookup,
    pawns,
    currentPawn,
    diceValue,
    reachableTiles,
    enterablePlaces,
    statusMessage,
    logs,
    addLog,
    rollDice,
    moveToTile,
    enterPlace,
    resetBoard,
  } = useBoardController();

  const [modalMode, setModalMode] = useState<HypothesisMode | null>(null);
  const [showRefutationPreview, setShowRefutationPreview] = useState(false);
  const [gameOverOutcome, setGameOverOutcome] =
    useState<GameOverOutcome | null>(null);

  const currentBoardPlace = currentPawn?.placeId
    ? places.find((item) => item.id === currentPawn.placeId)
    : undefined;

  // Every place, Praça Central included, has a card: suggestions are allowed in any of them.
  const currentPlaceCard =
    currentBoardPlace
      ? (MOCK_CARDS.find(
          (card) =>
            card.type === CardType.Place &&
            card.slug === currentBoardPlace.id
        ) ?? null)
      : null;

  const handleHypothesisSubmit = (selection: HypothesisSelection) => {
    const suspect = MOCK_CARDS.find((c) => c.id === selection.suspectCardId);
    const weapon = MOCK_CARDS.find((c) => c.id === selection.weaponCardId);
    const place = MOCK_CARDS.find((c) => c.id === selection.placeCardId);
    const isAccusation = modalMode === "accusation";

    addLog(
      isAccusation ? "accusation" : "suggestion",
      `${currentPawn?.name ?? "Você"} ${isAccusation ? "acusou" : "palpitou"}: ${suspect?.name ?? "?"} com ${weapon?.name ?? "?"} em ${place?.name ?? "?"}.`
    );

    if (isAccusation) {
      const isCorrect =
        selection.suspectCardId === MOCK_SOLUTION_CARDS[0].id &&
        selection.weaponCardId === MOCK_SOLUTION_CARDS[1].id &&
        selection.placeCardId === MOCK_SOLUTION_CARDS[2].id;

      setGameOverOutcome(isCorrect ? "victory" : "eliminated");
      addLog(
        "system",
        isCorrect
          ? `${currentPawn?.name ?? "Você"} acertou a acusação e venceu a partida!`
          : `${currentPawn?.name ?? "Você"} errou a acusação e foi eliminado.`
      );
    }

    setModalMode(null);
  };

  const handleRefutationRespond = (
    result: ResponseResult,
    shownCard?: Card
  ) => {
    addLog(
      "refutation",
      result === ResponseResult.Showed && shownCard
        ? `Você refutou mostrando "${shownCard.name}" em segredo.`
        : "Você passou a vez na refutação."
    );
    setShowRefutationPreview(false);
  };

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
              {roomCode && (
                <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                  #{roomCode.toUpperCase()}
                </span>
              )}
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
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={rollDice}
              className="cursor-pointer rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 shadow transition hover:bg-amber-300"
            >
              🎲 Rolar Dado (1d6)
            </button>
            <button
              type="button"
              disabled={!currentPlaceCard}
              onClick={() => setModalMode("suggestion")}
              title={
                currentPlaceCard
                  ? `Dar palpite em ${currentPlaceCard.name}`
                  : "Entre em um local para dar palpite"
              }
              className="cursor-pointer rounded-xl border border-amber-400/50 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Fazer Palpite
            </button>
            <button
              type="button"
              onClick={() => setModalMode("accusation")}
              className="cursor-pointer rounded-xl border border-red-500/50 bg-red-600/20 px-3.5 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-600/35"
            >
              Acusar
            </button>
            <button
              type="button"
              onClick={() => setShowRefutationPreview(true)}
              className="cursor-pointer rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
            >
              Simular Refutação
            </button>
            <button
              type="button"
              onClick={resetBoard}
              className="cursor-pointer rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500"
            >
              Reiniciar Peões
            </button>
          </div>
        </header>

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

                const isDoor = lookup.doorToPlace.has(key);
                const doorDirection = lookup.doorDirections.get(key);
                const isReachable = reachableTiles.has(key);
                const pawnHere = pawns.find(
                  (pawn) =>
                    pawn.placeId === null && pawn.posX === x && pawn.posY === y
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
                    title={isDoor ? `Entrada (${x}, ${y})` : `Rua (${x}, ${y})`}
                    className={tileClasses}
                    style={{
                      gridColumn: `${x + 1} / span 1`,
                      gridRow: `${y + 1} / span 1`,
                    }}
                  >
                    {pawnHere ? (
                      <span
                        title={pawnHere.name}
                        className={`z-10 h-[74%] w-[74%] rounded-full border-2 border-white shadow-md ${
                          pawnHere.isCurrentPlayer
                            ? "ring-2 ring-yellow-400"
                            : ""
                        }`}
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
                  (pawn) => pawn.placeId === place.id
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
                            className="h-4 w-4 rounded-full border-2 border-white shadow-md"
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

            <HandView cards={MOCK_PLAYER_HAND} />
          </div>

          {/* Side status & coordinate mirror */}
          <aside className="space-y-4 lg:col-span-3">
            <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-zinc-100">
                  Turno Atual (Mock)
                </h2>
                <span className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
                  1d6: {diceValue ?? "—"}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-zinc-400">
                {statusMessage}
              </p>

              <div className="space-y-1.5 rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Espelho game_players
                </p>
                <div className="flex justify-between">
                  <span className="text-zinc-400">posX:</span>
                  <span className="font-bold text-zinc-100">
                    {currentPawn?.posX ?? "null"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">posY:</span>
                  <span className="font-bold text-zinc-100">
                    {currentPawn?.posY ?? "null"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">placeId:</span>
                  <span className="font-bold text-zinc-100">
                    {currentPawn?.placeId ?? "null (rua)"}
                  </span>
                </div>
              </div>
            </section>

            <NotebookView />

            <GameLogView entries={logs} />

            <section className="space-y-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 text-xs text-zinc-400">
              <h3 className="text-sm font-bold text-zinc-100">Legenda</h3>
              <p>
                <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#cfc3ae] align-middle" />
                Tile de rua (1 passo do dado)
              </p>
              <p>
                <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-amber-300 align-middle" />
                Entrada de local (▲ ▼ ◀ ▶)
              </p>
              <p>
                <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-sky-400 align-middle" />
                Tile alcançável no turno
              </p>
            </section>
          </aside>
        </div>
      </div>

      {modalMode && (
        <HypothesisModal
          mode={modalMode}
          cards={MOCK_CARDS}
          lockedPlaceCard={currentPlaceCard}
          onClose={() => setModalMode(null)}
          onSubmit={handleHypothesisSubmit}
        />
      )}

      {showRefutationPreview && (
        <RefutationModal
          authorName="Jogador 2"
          suggestedCards={MOCK_INCOMING_SUGGESTION}
          playerHand={MOCK_PLAYER_HAND}
          onRespond={handleRefutationRespond}
          onClose={() => setShowRefutationPreview(false)}
        />
      )}

      {gameOverOutcome && (
        <GameOverModal
          outcome={gameOverOutcome}
          winnerName={currentPawn?.name ?? "Você"}
          solutionCards={MOCK_SOLUTION_CARDS}
          roomCode={roomCode}
          onContinueSpectating={() => setGameOverOutcome(null)}
        />
      )}
    </div>
  );
}
