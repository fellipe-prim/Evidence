"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import {
  BOARD_GRID_SIZE,
  ResponseResult,
  type Card,
  type DoorDirection,
  type GameStatePlayer,
} from "@/models";
import {
  coordKey,
  useCountdown,
  useGameController,
  type BoardPawn,
} from "@/controllers";
import { EvidenceLogoMark } from "@/views/brand/EvidenceLogo";
import { DiceRollOverlay } from "@/views/game/DiceRollOverlay";
import { GameLogView } from "@/views/game/GameLogView";
import { GameOverModal } from "@/views/game/GameOverModal";
import { HistoryModal } from "@/views/game/HistoryModal";
import {
  HypothesisModal,
  type HypothesisSelection,
} from "@/views/game/HypothesisModal";
import { LeaveGameModal } from "@/views/game/LeaveGameModal";
import { PlayerSeat } from "@/views/game/PlayerSeat";
import { RefutationModal } from "@/views/game/RefutationModal";
import { SuggestionPanel } from "@/views/game/SuggestionPanel";
import { HandView } from "@/views/hand/HandView";
import { NotebookView } from "@/views/notebook/NotebookView";

type DrawerKind = "cards" | "notes" | "log";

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

/** Distributes opponents clockwise around the left, top, and right table edges. */
function distributeOpponents(opponents: GameStatePlayer[]): {
  left: GameStatePlayer[];
  top: GameStatePlayer[];
  right: GameStatePlayer[];
} {
  if (opponents.length === 1) {
    return { left: [], top: [opponents[0]], right: [] };
  }
  if (opponents.length === 2) {
    return { left: [opponents[0]], top: [opponents[1]], right: [] };
  }
  if (opponents.length === 3) {
    return { left: [opponents[0]], top: [opponents[1]], right: [opponents[2]] };
  }
  if (opponents.length === 4) {
    return {
      left: [opponents[0]],
      top: [opponents[1], opponents[2]],
      right: [opponents[3]],
    };
  }
  return {
    left: [opponents[0], opponents[1]],
    top: [opponents[2]],
    right: [opponents[3], opponents[4]],
  };
}

interface BoardViewProps {
  /** Match room code (also displayed in the top bar). */
  roomCode: string;
}

/**
 * Immersive full-table view for the 27x27 city board with surrounding player
 * seats (Disco Elysium portraits + face-down card fans) and collapsible drawers.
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
  const [openDrawer, setOpenDrawer] = useState<DrawerKind | null>(null);
  const [dismissedDiceKey, setDismissedDiceKey] = useState<string | null>(null);
  const autoPassIn = useCountdown(
    autoPassKey,
    AUTO_PASS_SECONDS,
    isAccusing,
    endTurn
  );

  const diceKey =
    state && state.diceValue !== null
      ? `${state.turnNumber}-${state.currentPlayerId}-${state.diceValue}`
      : null;

  const handleCloseDiceOverlay = useCallback(() => {
    setDismissedDiceKey(diceKey);
  }, [diceKey]);

  const toggleDrawer = (drawer: DrawerKind) => {
    setOpenDrawer((current) => (current === drawer ? null : drawer));
  };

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
      <main className="flex min-h-screen flex-1 items-center justify-center bg-[#100d0b] p-4 text-[#f3ead8]">
        {loadError ? (
          <div className="max-w-sm space-y-4 rounded-2xl border border-amber-400/25 bg-[#1b1612] p-6 text-center shadow-2xl">
            <p className="text-sm text-red-200">{loadError}</p>
            <Link
              href="/"
              className="inline-block rounded-xl border border-amber-400/35 bg-black/40 px-4 py-2.5 text-xs font-semibold text-amber-100 transition hover:border-amber-300"
            >
              Voltar ao início
            </Link>
          </div>
        ) : (
          <p className="font-serif text-stone-400">Carregando partida...</p>
        )}
      </main>
    );
  }

  // Order players clockwise starting from the local player so table seats match turn order.
  const sortedPlayers = [...state.players].sort(
    (a, b) => a.turnOrder - b.turnOrder
  );
  const myIndex = sortedPlayers.findIndex(
    (player) => player.id === state.me.playerId
  );
  const myPlayer = myIndex >= 0 ? sortedPlayers[myIndex] : sortedPlayers[0];
  const opponents =
    myIndex >= 0
      ? [
          ...sortedPlayers.slice(myIndex + 1),
          ...sortedPlayers.slice(0, myIndex),
        ]
      : sortedPlayers.slice(1);
  const seats = distributeOpponents(opponents);

  const renderSeat = (
    player: GameStatePlayer,
    align: "left" | "right" = "left"
  ) => {
    const isMe = player.id === state.me.playerId;
    return (
      <PlayerSeat
        key={player.id}
        player={player}
        cardCount={isMe ? hand.length : player.handCount}
        isMe={isMe}
        isTurn={state.currentPlayerId === player.id}
        isResponding={suggestion?.pendingPlayerId === player.id}
        isWinner={state.winnerPlayerId === player.id}
        align={align}
      />
    );
  };

  return (
    <div
      className="relative flex min-h-dvh flex-col justify-between p-3 text-[#f3ead8] sm:px-5 sm:py-3 lg:h-dvh lg:overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at center, #251d17 0%, #100d0b 75%)",
      }}
    >
      {/* Top HUD: Room info + Top opponents + Turn actions */}
      <header className="mx-auto flex w-full max-w-[1520px] shrink-0 flex-wrap items-start justify-between gap-3">
        <div className="rounded-2xl border border-amber-400/25 bg-[#14100d]/92 px-4 py-2.5 shadow-xl">
          <div className="flex items-center gap-2.5">
            <EvidenceLogoMark className="h-6 w-6 shrink-0" />
            <span className="font-serif text-base font-bold tracking-wider text-[#f5ebd6]">
              EVIDENCE
            </span>
            <span className="rounded border border-amber-400/30 bg-black/50 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-200">
              #{state.code}
            </span>
            <span className="rounded border border-stone-700 bg-black/50 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300">
              1d6: {state.diceValue ?? "—"}
            </span>
            <Link
              href="/"
              className="text-xs text-stone-400 underline underline-offset-4 transition hover:text-amber-300"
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
          <p className="mt-1 max-w-md text-xs text-stone-300">
            <span className="font-mono font-semibold text-amber-200/90">
              Turno {state.turnNumber}
            </span>{" "}
            • {statusMessage}
          </p>
        </div>

        {/* Top opponent seats */}
        {seats.top.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {seats.top.map((player) => renderSeat(player, "left"))}
          </div>
        )}

        {/* Turn actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canRoll}
            onClick={rollDice}
            className="cursor-pointer rounded-xl bg-[#d4a24c] px-4 py-2 text-xs font-bold text-stone-950 shadow-lg transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            🎲 Rolar Dado (1d6)
          </button>
          <button
            type="button"
            disabled={!canEndTurn}
            onClick={endTurn}
            className="cursor-pointer rounded-xl border border-stone-700 bg-[#14100d]/90 px-3.5 py-2 text-xs font-semibold text-stone-200 transition hover:border-stone-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {autoPassIn === null
              ? "Passar a Vez"
              : `Passar a Vez (${autoPassIn}s)`}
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
            className="cursor-pointer rounded-xl border border-red-500/50 bg-red-900/40 px-3.5 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-800/55 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Acusar
          </button>
        </div>
      </header>

      {actionError && (
        <p className="mx-auto mt-3 w-full max-w-3xl rounded-xl border border-red-500/40 bg-red-950/60 px-4 py-2 text-center text-xs text-red-200">
          {actionError}
        </p>
      )}

      {/* Middle Stage: Left Seats + Center 27x27 Board + Right Seats */}
      <main className="mx-auto my-3 grid min-h-0 w-full max-w-[1520px] flex-1 items-center gap-3 lg:grid-cols-12">
        {/* Left opponent seats */}
        <div className="flex flex-row flex-wrap items-center justify-center gap-3 lg:col-span-2 lg:flex-col lg:items-start">
          {seats.left.map((player) => renderSeat(player, "left"))}
        </div>

        {/* Center 27x27 City Board sized to fit viewport height without page scroll */}
        <div className="flex min-h-0 flex-col items-center justify-center lg:col-span-8">
          <div
            className="relative grid aspect-square w-full max-w-[min(100%,calc(100dvh-236px))] select-none overflow-hidden rounded-2xl border-[6px] border-[#18130f] bg-stone-900 shadow-[0_24px_60px_rgba(0,0,0,0.75)] ring-1 ring-amber-400/30"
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
              const doorPlaceName = places.find(
                (place) => place.id === doorPlaceId
              )?.name;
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

                  <span className="relative z-10 rounded bg-black/60 px-1.5 py-0.5 font-serif text-[10px] font-bold leading-tight text-amber-50 backdrop-blur-[1px] sm:text-xs">
                    {place.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right opponent seats */}
        <div className="flex flex-row flex-wrap items-center justify-center gap-3 lg:col-span-2 lg:flex-col lg:items-end">
          {seats.right.map((player) => renderSeat(player, "right"))}
        </div>
      </main>

      {/* Active suggestion floating panel so it never triggers vertical page scroll */}
      {suggestion && !openDrawer && (
        <div className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-3xl">
          <SuggestionPanel
            key={suggestion.id}
            suggestion={suggestion}
            players={state.players}
            myPlayerId={state.me.playerId}
          />
        </div>
      )}

      {/* Collapsible Floating Drawers (hidden until toggled) */}
      {openDrawer === "cards" && (
        <div className="fixed inset-x-4 bottom-24 z-40 mx-auto max-w-3xl rounded-2xl border border-amber-400/45 bg-[#14100d]/96 p-3 shadow-2xl backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="font-serif text-xs font-bold uppercase tracking-wider text-amber-300">
              🃏 Suas Cartas Privadas
            </span>
            <button
              type="button"
              onClick={() => setOpenDrawer(null)}
              className="cursor-pointer rounded-md border border-stone-700 px-2 py-0.5 text-xs text-stone-400 transition hover:text-white"
            >
              ✕
            </button>
          </div>
          <HandView cards={hand} />
        </div>
      )}

      {openDrawer === "notes" && (
        <div className="fixed bottom-24 right-4 z-40 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-amber-400/45 bg-[#14100d]/96 p-3 shadow-2xl backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="font-serif text-xs font-bold uppercase tracking-wider text-amber-300">
              📋 Caderno do Detetive
            </span>
            <button
              type="button"
              onClick={() => setOpenDrawer(null)}
              className="cursor-pointer rounded-md border border-stone-700 px-2 py-0.5 text-xs text-stone-400 transition hover:text-white"
            >
              ✕
            </button>
          </div>
          <NotebookView
            key={state.me.playerId}
            cards={cards}
            roomCode={state.code}
            gamePlayerId={state.me.playerId}
            knownCardIds={knownCardIds}
          />
        </div>
      )}

      {openDrawer === "log" && (
        <div className="fixed bottom-24 right-4 z-40 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-amber-400/45 bg-[#14100d]/96 p-3 shadow-2xl backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="font-serif text-xs font-bold uppercase tracking-wider text-amber-300">
              📜 Diário da Investigação
            </span>
            <button
              type="button"
              onClick={() => setOpenDrawer(null)}
              className="cursor-pointer rounded-md border border-stone-700 px-2 py-0.5 text-xs text-stone-400 transition hover:text-white"
            >
              ✕
            </button>
          </div>
          <GameLogView
            entries={logs}
            onOpenHistory={() => setIsHistoryOpen(true)}
          />
        </div>
      )}

      {/* Bottom HUD: Local Player Seat + Collapsible Drawer Triggers */}
      <footer className="z-30 mx-auto flex w-full max-w-[1520px] shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/25 bg-[#14100d]/95 px-3.5 py-2 shadow-2xl backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          {myPlayer && renderSeat(myPlayer, "left")}

          <button
            type="button"
            onClick={() => toggleDrawer("cards")}
            className={`cursor-pointer rounded-xl border px-4 py-2.5 text-xs font-bold shadow transition ${
              openDrawer === "cards"
                ? "border-amber-400 bg-[#d4a24c] text-stone-950"
                : "border-amber-400/45 bg-black/50 text-amber-100 hover:bg-amber-400/15"
            }`}
          >
            🃏{" "}
            {openDrawer === "cards"
              ? "Esconder Cartas"
              : `Ver Minhas Cartas (${hand.length})`}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleDrawer("notes")}
            className={`cursor-pointer rounded-xl border px-4 py-2.5 text-xs font-bold shadow transition ${
              openDrawer === "notes"
                ? "border-amber-400 bg-[#d4a24c] text-stone-950"
                : "border-amber-400/45 bg-black/50 text-amber-100 hover:bg-amber-400/15"
            }`}
          >
            📋 Bloco de Anotações
          </button>

          <button
            type="button"
            onClick={() => toggleDrawer("log")}
            className={`cursor-pointer rounded-xl border px-4 py-2.5 text-xs font-bold shadow transition ${
              openDrawer === "log"
                ? "border-amber-400 bg-[#d4a24c] text-stone-950"
                : "border-amber-400/45 bg-black/50 text-amber-100 hover:bg-amber-400/15"
            }`}
          >
            📜 Histórico ({logs.length})
          </button>
        </div>
      </footer>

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
            state.players.find((player) => player.id === suggestion.playerId)
              ?.username ?? "?"
          }
          suggestedCards={[
            suggestion.suspect,
            suggestion.weapon,
            suggestion.place,
          ]}
          playerHand={hand}
          onRespond={handleRefutation}
        />
      )}

      {diceKey !== null &&
        dismissedDiceKey !== diceKey &&
        state.diceValue !== null && (
          <DiceRollOverlay
            key={diceKey}
            value={state.diceValue}
            rollerName={
              state.currentPlayerId === state.me.playerId
                ? "Você"
                : (state.players.find(
                    (player) => player.id === state.currentPlayerId
                  )?.username ?? "Jogador")
            }
            onDone={handleCloseDiceOverlay}
          />
        )}
    </div>
  );
}
