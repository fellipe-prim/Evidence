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

interface WalkStart {
  x: number;
  y: number;
  used: number;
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

  const occupied = new Set<string>();
  for (const pawn of allPawns) {
    if (
      pawn.id !== activePawn.id &&
      pawn.placeId === null &&
      pawn.posX !== null &&
      pawn.posY !== null
    ) {
      occupied.add(coordKey(pawn.posX, pawn.posY));
    }
  }
  const isWalkable = (x: number, y: number) =>
    isStreetTile(x, y, lookup) && !occupied.has(coordKey(x, y));

  let starts: WalkStart[];
  if (activePawn.placeId) {
    const place = places.find((item) => item.id === activePawn.placeId);
    if (!place) return { tiles, places: reachablePlaces };
    starts = place.doors
      .filter((door) => isWalkable(door.x, door.y))
      .map((door) => ({ x: door.x, y: door.y, used: 1 }));
  } else if (activePawn.posX !== null && activePawn.posY !== null) {
    starts = [{ x: activePawn.posX, y: activePawn.posY, used: 0 }];
  } else {
    return { tiles, places: reachablePlaces };
  }

  const visited = new Map<string, number>();
  const queue: WalkStart[] = [];

  for (const start of starts) {
    if (start.used > steps) continue;
    const startKey = coordKey(start.x, start.y);
    visited.set(startKey, start.used);
    queue.push(start);
  }

  while (queue.length > 0) {
    const current = queue.shift()!;
    const key = coordKey(current.x, current.y);
    const doorPlaceId = lookup.doorToPlace.get(key);

    if (current.used > 0) {
      if (doorPlaceId && doorPlaceId !== activePawn.placeId) {
        reachablePlaces.add(doorPlaceId);
        tiles.add(key);
      } else if (!doorPlaceId) {
        tiles.add(key);
      }
    }

    if (current.used >= steps) continue;

    for (const [dx, dy] of DIRECTIONS) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      const nextKey = coordKey(nx, ny);
      if (!isWalkable(nx, ny)) continue;
      const nextDist = current.used + 1;
      const prevDist = visited.get(nextKey);
      if (prevDist !== undefined && prevDist <= nextDist) continue;
      visited.set(nextKey, nextDist);
      queue.push({ x: nx, y: ny, used: nextDist });
    }
  }
  return { tiles, places: reachablePlaces };
}
