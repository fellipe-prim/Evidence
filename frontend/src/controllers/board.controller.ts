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

/** Rolls a standard 6-sided die (1d6). */
export function rollD6(): number {
  return Math.floor(Math.random() * 6) + 1;
}

/**
 * Computes all street tiles and places reachable within `steps` moves using BFS.
 * - Exiting a place: stepping onto any of its doors costs 1 step.
 * - Reaching another place's door within range enables entering that place.
 */
export function computeReachableMoves(
  activePawn: BoardPawn,
  steps: number,
  allPawns: BoardPawn[],
  places: BoardPlace[] = BOARD_PLACES
): BoardReachability {
  const tiles = new Set<string>();
  const reachablePlaces = new Set<string>();

  if (steps <= 0) {
    return { tiles, places: reachablePlaces };
  }

  const { blockedCells, doorToPlace } = buildBoardLookup(places);

  // Street tiles occupied by other players cannot be traversed.
  const occupiedByOthers = new Set<string>();
  for (const pawn of allPawns) {
    if (
      pawn.playerId !== activePawn.playerId &&
      pawn.placeId === null &&
      pawn.posX !== null &&
      pawn.posY !== null
    ) {
      occupiedByOthers.add(coordKey(pawn.posX, pawn.posY));
    }
  }

  const visited = new Map<string, number>();
  const queue: { x: number; y: number; dist: number }[] = [];

  if (activePawn.placeId) {
    const currentPlace = places.find((p) => p.id === activePawn.placeId);
    if (!currentPlace) {
      return { tiles, places: reachablePlaces };
    }

    for (const door of currentPlace.doors) {
      const key = coordKey(door.x, door.y);
      if (occupiedByOthers.has(key)) continue;
      visited.set(key, 1);
      tiles.add(key);
      queue.push({ x: door.x, y: door.y, dist: 1 });
    }
  } else if (activePawn.posX !== null && activePawn.posY !== null) {
    const startKey = coordKey(activePawn.posX, activePawn.posY);
    visited.set(startKey, 0);
    queue.push({ x: activePawn.posX, y: activePawn.posY, dist: 0 });
  } else {
    return { tiles, places: reachablePlaces };
  }

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentKey = coordKey(current.x, current.y);

    const doorPlaceId = doorToPlace.get(currentKey);
    if (
      doorPlaceId &&
      doorPlaceId !== activePawn.placeId &&
      current.dist <= steps
    ) {
      reachablePlaces.add(doorPlaceId);
    }

    if (current.dist >= steps) continue;

    for (const [dx, dy] of DIRECTIONS) {
      const nx = current.x + dx;
      const ny = current.y + dy;

      if (nx < 0 || nx >= BOARD_GRID_SIZE || ny < 0 || ny >= BOARD_GRID_SIZE) {
        continue;
      }

      const nextKey = coordKey(nx, ny);
      if (blockedCells.has(nextKey) || occupiedByOthers.has(nextKey)) {
        continue;
      }

      const nextDist = current.dist + 1;
      const prevDist = visited.get(nextKey);
      if (prevDist === undefined || nextDist < prevDist) {
        visited.set(nextKey, nextDist);
        tiles.add(nextKey);
        queue.push({ x: nx, y: ny, dist: nextDist });
      }
    }
  }

  return { tiles, places: reachablePlaces };
}
