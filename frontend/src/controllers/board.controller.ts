import {
  BOARD_GRID_SIZE,
  BOARD_PLACES,
  type BoardPlace,
  type DoorDirection,
} from "@/models";

/** Spatial representation of a pawn on the board. */
export interface BoardPawn {
  playerId: number;
  name: string;
  color: string;
  posX: number | null;
  posY: number | null;
  placeId: string | null;
  isCurrentPlayer?: boolean;
  isMe?: boolean;
  isEliminated?: boolean;
  isAway?: boolean;
  hasLeft?: boolean;
  isWinner?: boolean;
  isResponding?: boolean;
}

/** Reachable targets computed after rolling the die. */
export interface BoardReachability {
  /** Keys formatted as `"x,y"` for reachable street tiles. */
  tiles: Set<string>;
  /** Place IDs whose door tile is within range on this turn. */
  places: Set<string>;
}

export interface BoardLookup {
  /** Tiles occupied by buildings (non-walkable as street). */
  blockedCells: Set<string>;
  /** Maps a door tile (`"x,y"`) to its corresponding place ID. */
  doorToPlace: Map<string, string>;
  /** Maps a door tile (`"x,y"`) to the arrow direction pointing into its place. */
  doorDirections: Map<string, DoorDirection>;
}

const DIRECTIONS: readonly [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export function coordKey(x: number, y: number): string {
  return `${x},${y}`;
}

/** Precomputes building-blocked cells and door tiles for O(1) lookups. */
export function buildBoardLookup(
  places: BoardPlace[] = BOARD_PLACES
): BoardLookup {
  const blockedCells = new Set<string>();
  const doorToPlace = new Map<string, string>();
  const doorDirections = new Map<string, DoorDirection>();

  for (const place of places) {
    for (let y = place.y1; y <= place.y2; y += 1) {
      for (let x = place.x1; x <= place.x2; x += 1) {
        blockedCells.add(coordKey(x, y));
      }
    }

    for (const door of place.doors) {
      const key = coordKey(door.x, door.y);
      doorToPlace.set(key, place.id);
      doorDirections.set(key, door.direction);
    }
  }

  return { blockedCells, doorToPlace, doorDirections };
}

export interface BoardCoord {
  x: number;
  y: number;
}

interface WalkStart extends BoardCoord {
  used: number;
}

interface WalkContext {
  lookup: BoardLookup;
  starts: WalkStart[];
  neighbors: (x: number, y: number) => BoardCoord[];
}

function createWalkContext(
  activePawn: BoardPawn,
  allPawns: BoardPawn[],
  places: BoardPlace[]
): WalkContext | null {
  const lookup = buildBoardLookup(places);
  const occupied = new Set<string>();
  for (const pawn of allPawns) {
    if (
      pawn.playerId !== activePawn.playerId &&
      pawn.placeId === null &&
      pawn.posX !== null &&
      pawn.posY !== null
    ) {
      occupied.add(coordKey(pawn.posX, pawn.posY));
    }
  }

  const isWalkable = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < BOARD_GRID_SIZE &&
    y < BOARD_GRID_SIZE &&
    !lookup.blockedCells.has(coordKey(x, y)) &&
    !occupied.has(coordKey(x, y));

  const neighbors = (x: number, y: number) =>
    DIRECTIONS.map(([dx, dy]) => ({ x: x + dx, y: y + dy })).filter((next) =>
      isWalkable(next.x, next.y)
    );

  if (activePawn.placeId) {
    const place = places.find((item) => item.id === activePawn.placeId);
    if (!place) return null;
    const starts = place.doors
      .filter((door) => isWalkable(door.x, door.y))
      .map((door) => ({ x: door.x, y: door.y, used: 1 }));
    return { lookup, starts, neighbors };
  }
  if (activePawn.posX === null || activePawn.posY === null) return null;
  return {
    lookup,
    starts: [{ x: activePawn.posX, y: activePawn.posY, used: 0 }],
    neighbors,
  };
}

function enteredPlace(
  context: WalkContext,
  activePawn: BoardPawn,
  key: string,
  used: number
): string | null {
  const placeId = context.lookup.doorToPlace.get(key);
  return used > 0 && placeId && placeId !== activePawn.placeId ? placeId : null;
}

export function computeReachableMoves(
  activePawn: BoardPawn,
  steps: number,
  allPawns: BoardPawn[],
  places: BoardPlace[] = BOARD_PLACES
): BoardReachability {
  const tiles = new Set<string>();
  const reachablePlaces = new Set<string>();
  const context = steps > 0 ? createWalkContext(activePawn, allPawns, places) : null;
  if (!context) return { tiles, places: reachablePlaces };

  const trail = new Set<string>();
  const visit = (x: number, y: number, used: number) => {
    const key = coordKey(x, y);
    const placeId = enteredPlace(context, activePawn, key, used);
    if (placeId) {
      reachablePlaces.add(placeId);
      tiles.add(key);
    }
    if (used === steps) {
      if (!context.lookup.doorToPlace.has(key)) tiles.add(key);
      return;
    }
    for (const next of context.neighbors(x, y)) {
      const nextKey = coordKey(next.x, next.y);
      if (trail.has(nextKey)) continue;
      trail.add(nextKey);
      visit(next.x, next.y, used + 1);
      trail.delete(nextKey);
    }
  };

  for (const start of context.starts) {
    trail.add(coordKey(start.x, start.y));
    visit(start.x, start.y, start.used);
    trail.delete(coordKey(start.x, start.y));
  }
  return { tiles, places: reachablePlaces };
}

export function findMovePath(
  activePawn: BoardPawn,
  steps: number | null,
  targets: ReadonlySet<string>,
  allPawns: BoardPawn[],
  places: BoardPlace[] = BOARD_PLACES
): BoardCoord[] | null {
  const context = createWalkContext(activePawn, allPawns, places);
  if (!context) return null;
  const isDoorTarget = [...targets].some((key) => context.lookup.doorToPlace.has(key));
  const fromPlace = activePawn.placeId !== null;
  const firstStep = (start: WalkStart) => (fromPlace ? [{ x: start.x, y: start.y }] : []);

  if (steps !== null && !isDoorTarget) {
    const trail: BoardCoord[] = [];
    const seen = new Set<string>();
    const search = (x: number, y: number, used: number): boolean => {
      if (used === steps) return targets.has(coordKey(x, y));
      for (const next of context.neighbors(x, y)) {
        const nextKey = coordKey(next.x, next.y);
        if (seen.has(nextKey)) continue;
        seen.add(nextKey);
        trail.push(next);
        if (search(next.x, next.y, used + 1)) return true;
        trail.pop();
        seen.delete(nextKey);
      }
      return false;
    };
    for (const start of context.starts) {
      seen.clear();
      trail.length = 0;
      seen.add(coordKey(start.x, start.y));
      if (search(start.x, start.y, start.used)) return [...firstStep(start), ...trail];
    }
    return null;
  }

  const previous = new Map<string, string | null>();
  const queue: BoardCoord[] = [];
  for (const start of context.starts) {
    previous.set(coordKey(start.x, start.y), null);
    queue.push(start);
  }
  while (queue.length > 0) {
    const current = queue.shift()!;
    const key = coordKey(current.x, current.y);
    if (targets.has(key) && (fromPlace || previous.get(key) !== null)) {
      const path: BoardCoord[] = [];
      for (let step: string | null = key; step !== null; step = previous.get(step) ?? null) {
        const [x, y] = step.split(",").map(Number);
        path.unshift({ x, y });
      }
      return fromPlace ? path : path.slice(1);
    }
    for (const next of context.neighbors(current.x, current.y)) {
      const nextKey = coordKey(next.x, next.y);
      if (previous.has(nextKey)) continue;
      previous.set(nextKey, key);
      queue.push(next);
    }
  }
  return null;
}
