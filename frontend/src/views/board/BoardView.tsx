"use client";

import { BOARD_GRID_SIZE } from "@/models";
import { coordKey, useBoardController } from "@/controllers";

/** Temporary distinct tones per place until the final color identity is defined. */
const PLACE_COLORS: Record<string, string> = {
  restaurante: "#6b2626",
  hotel: "#5c3d28",
  hospital: "#215a66",
  banco: "#3b4c5e",
  floricultura: "#24594a",
  prefeitura: "#6e3b2e",
  mansao: "#6e472b",
  cemiterio: "#3c3a37",
  estacao: "#1f4d4f",
  boate: "#5e2758",
  praca: "#2d5a36",
};

/** Precomputed list of all grid coordinates (row-major). */
const ALL_GRID_COORDS = Array.from(
  { length: BOARD_GRID_SIZE * BOARD_GRID_SIZE },
  (_, index) => ({
    x: index % BOARD_GRID_SIZE,
    y: Math.floor(index / BOARD_GRID_SIZE),
  })
);

/**
 * Pure presentation view for the 20x20 city board.
 * Delegates all movement rules and state updates to `useBoardController`.
 */
export function BoardView() {
  const {
    places,
    lookup,
    pawns,
    currentPawn,
    diceValue,
    reachableTiles,
    enterablePlaces,
    statusMessage,
    rollDice,
    moveToTile,
    enterPlace,
    resetBoard,
  } = useBoardController();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
              Evidence • Grid {BOARD_GRID_SIZE}×{BOARD_GRID_SIZE}
            </p>
            <h1 className="text-lg font-bold text-zinc-50 sm:text-xl">
              Tabuleiro da Cidade
            </h1>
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
              onClick={resetBoard}
              className="cursor-pointer rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500"
            >
              Reiniciar Peões
            </button>
          </div>
        </header>

        {/* Main area: Board + Side inspector */}
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* 20x20 City Board */}
          <div className="flex justify-center lg:col-span-8">
            <div
              className="relative grid aspect-square w-full max-w-[700px] select-none rounded-2xl border-[6px] border-zinc-900 bg-stone-900 shadow-2xl"
              style={{
                gridTemplateColumns: `repeat(${BOARD_GRID_SIZE}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${BOARD_GRID_SIZE}, minmax(0, 1fr))`,
              }}
            >
              {/* Street tiles (excluding cells occupied by buildings) */}
              {ALL_GRID_COORDS.map(({ x, y }) => {
                const key = coordKey(x, y);
                if (lookup.blockedCells.has(key)) return null;

                const isDoor = lookup.doorToPlace.has(key);
                const isReachable = reachableTiles.has(key);
                const pawnHere = pawns.find(
                  (pawn) =>
                    pawn.placeId === null && pawn.posX === x && pawn.posY === y
                );

                let tileClasses =
                  "relative flex items-center justify-center border transition-colors ";

                if (isDoor && isReachable) {
                  tileClasses +=
                    "cursor-pointer border-amber-700 bg-yellow-300 shadow-[inset_0_0_0_2px_#854d0e]";
                } else if (isReachable) {
                  tileClasses +=
                    "cursor-pointer border-sky-600 bg-sky-300 hover:bg-sky-400";
                } else if (isDoor) {
                  tileClasses += "border-amber-700/70 bg-amber-200";
                } else {
                  tileClasses += "border-stone-700/35 bg-[#cfc3ae]";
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
                        className={`z-10 h-[72%] w-[72%] rounded-full border-2 border-white shadow-md ${
                          pawnHere.isCurrentPlayer
                            ? "ring-2 ring-yellow-400"
                            : ""
                        }`}
                        style={{ backgroundColor: pawnHere.color }}
                      />
                    ) : isDoor ? (
                      <span className="text-[9px] leading-none text-amber-900/80">
                        ◆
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

                return (
                  <button
                    key={place.id}
                    type="button"
                    disabled={!canEnter}
                    onClick={() => canEnter && enterPlace(place.id)}
                    className={`relative z-[3] flex flex-col items-center justify-center overflow-hidden rounded-md border-2 p-1 text-center shadow-inner transition ${
                      canEnter
                        ? "z-[6] cursor-pointer border-yellow-300 ring-2 ring-yellow-400 hover:scale-[1.015]"
                        : "border-white/20"
                    }`}
                    style={{
                      gridColumn: `${place.x1 + 1} / ${place.x2 + 2}`,
                      gridRow: `${place.y1 + 1} / ${place.y2 + 2}`,
                      background: place.isPlaza
                        ? "radial-gradient(circle, #3f7d4d 0%, #244a2c 75%)"
                        : (PLACE_COLORS[place.id] ?? "#3f3f46"),
                    }}
                  >
                    {place.isPlaza && (
                      <span className="mb-1 h-6 w-6 rounded-full border-2 border-slate-200 bg-sky-400 shadow" />
                    )}

                    <span className="text-[10px] font-bold leading-tight text-white drop-shadow sm:text-xs">
                      {place.name}
                    </span>

                    {canEnter && (
                      <span className="mt-1 rounded-full bg-yellow-300 px-2 py-0.5 text-[10px] font-bold text-zinc-950">
                        Entrar
                      </span>
                    )}

                    {pawnsInside.length > 0 && (
                      <div className="mt-1.5 flex items-center gap-1">
                        {pawnsInside.map((pawn) => (
                          <span
                            key={pawn.playerId}
                            title={pawn.name}
                            className="h-3.5 w-3.5 rounded-full border-2 border-white shadow"
                            style={{ backgroundColor: pawn.color }}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side status & coordinate mirror */}
          <aside className="space-y-4 lg:col-span-4">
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

            <section className="space-y-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 text-xs text-zinc-400">
              <h3 className="text-sm font-bold text-zinc-100">Legenda</h3>
              <p>
                <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#cfc3ae] align-middle" />
                Tile de rua (1 passo do dado)
              </p>
              <p>
                <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-amber-200 align-middle" />
                Entrada de local (◆)
              </p>
              <p>
                <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-sky-300 align-middle" />
                Tile alcançável no turno
              </p>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
