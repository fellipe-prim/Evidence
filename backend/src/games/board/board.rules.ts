import { BOARD_GRID_SIZE, BOARD_PLACES, type BoardPlace } from './board.layout';

export interface BoardPawn {
  id: number;
  placeId: string | null;
  posX: number | null;
  posY: number | null;
}

export interface BoardLookup {
  blockedCells: Set<string>;
  doorToPlace: Map<string, string>;
}

export interface Reachability {
  tiles: Set<string>;
  places: Set<string>;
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

export function buildBoardLookup(
  places: readonly BoardPlace[] = BOARD_PLACES,
): BoardLookup {
  const blockedCells = new Set<string>();
  const doorToPlace = new Map<string, string>();

  for (const place of places) {
    for (let y = place.y1; y <= place.y2; y++) {
      for (let x = place.x1; x <= place.x2; x++) {
        blockedCells.add(coordKey(x, y));
      }
    }
    for (const door of place.doors) {
      doorToPlace.set(coordKey(door.x, door.y), place.id);
    }
  }

  return { blockedCells, doorToPlace };
}

const DEFAULT_LOOKUP = buildBoardLookup();

export function isStreetTile(
  x: number,
  y: number,
  lookup: BoardLookup = DEFAULT_LOOKUP,
): boolean {
  return (
    x >= 0 &&
    y >= 0 &&
    x < BOARD_GRID_SIZE &&
    y < BOARD_GRID_SIZE &&
    !lookup.blockedCells.has(coordKey(x, y))
  );
}

export function computeReachableMoves(
  activePawn: BoardPawn,
  steps: number,
  allPawns: readonly BoardPawn[],
  places: readonly BoardPlace[] = BOARD_PLACES,
): Reachability {
  const tiles = new Set<string>();
  const reachablePlaces = new Set<string>();
  if (steps <= 0) return { tiles, places: reachablePlaces };

  const lookup =
    places === BOARD_PLACES ? DEFAULT_LOOKUP : buildBoardLookup(places);

  const occupiedByOthers = new Set<string>();
  for (const pawn of allPawns) {
    if (
      pawn.id !== activePawn.id &&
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
    const currentPlace = places.find(
      (place) => place.id === activePawn.placeId,
    );
    if (!currentPlace) return { tiles, places: reachablePlaces };

    for (const door of currentPlace.doors) {
      const key = coordKey(door.x, door.y);
      if (occupiedByOthers.has(key)) continue;
      visited.set(key, 1);
      tiles.add(key);
      queue.push({ x: door.x, y: door.y, dist: 1 });
    }
  } else if (activePawn.posX !== null && activePawn.posY !== null) {
    visited.set(coordKey(activePawn.posX, activePawn.posY), 0);
    queue.push({ x: activePawn.posX, y: activePawn.posY, dist: 0 });
  } else {
    return { tiles, places: reachablePlaces };
  }

  while (queue.length > 0) {
    const current = queue.shift()!;
    const doorPlaceId = lookup.doorToPlace.get(coordKey(current.x, current.y));
    if (doorPlaceId && doorPlaceId !== activePawn.placeId) {
      reachablePlaces.add(doorPlaceId);
    }
    if (current.dist >= steps) continue;

    for (const [dx, dy] of DIRECTIONS) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      const nextKey = coordKey(nx, ny);
      if (!isStreetTile(nx, ny, lookup) || occupiedByOthers.has(nextKey)) {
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
