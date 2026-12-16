/** Square dimension of the city street grid (27x27 tiles, indices 0..26, center at 13). */
export const BOARD_GRID_SIZE = 27;

/** Coordinate of a street tile on the board. */
export interface BoardCoord {
  x: number;
  y: number;
}

/** Direction from a door street tile pointing into its adjacent place. */
export type DoorDirection = "up" | "down" | "left" | "right";

/** Street tile acting as an entrance/exit door for a place. */
export interface BoardDoor extends BoardCoord {
  direction: DoorDirection;
}

/** Geometric definition of a city place on the board. */
export interface BoardPlace {
  id: string;
  name: string;
  /** Dynamically linked to the `Card.id` returned by the backend. */
  cardId?: number;
  /** Inclusive grid bounds (x1..x2, y1..y2) occupied by the building. */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /**
   * Flags the central plaza in the middle of the map (layout only).
   * It is still a regular place with a card: suggestions are allowed there.
   */
  isPlaza?: boolean;
  /** Adjacent street tiles that act as entrance/exit doors for this place. */
  doors: BoardDoor[];
}

/**
 * Symmetric 27x27 city layout: 10 perimeter places + Praça Central (9x9) at center,
 * 11 places in total, each one matching a place card (`Card.slug === BoardPlace.id`).
 * All buildings use odd dimensions so entrances align cleanly with streets and walkways.
 */
export const BOARD_PLACES: BoardPlace[] = [
  {
    id: "restaurante",
    name: "Restaurante",
    x1: 0,
    y1: 0,
    x2: 4,
    y2: 4,
    doors: [{ x: 2, y: 5, direction: "up" }],
  },
  {
    id: "hotel",
    name: "Hotel",
    x1: 9,
    y1: 0,
    x2: 17,
    y2: 4,
    doors: [
      { x: 11, y: 5, direction: "up" },
      { x: 15, y: 5, direction: "up" },
    ],
  },
  {
    id: "hospital",
    name: "Hospital",
    x1: 22,
    y1: 0,
    x2: 26,
    y2: 4,
    doors: [{ x: 24, y: 5, direction: "up" }],
  },
  {
    id: "banco",
    name: "Banco",
    x1: 0,
    y1: 7,
    x2: 4,
    y2: 11,
    doors: [{ x: 5, y: 9, direction: "left" }],
  },
  {
    id: "floricultura",
    name: "Floricultura",
    x1: 0,
    y1: 15,
    x2: 4,
    y2: 19,
    doors: [{ x: 5, y: 17, direction: "left" }],
  },
  {
    id: "prefeitura",
    name: "Prefeitura",
    x1: 22,
    y1: 7,
    x2: 26,
    y2: 11,
    doors: [{ x: 21, y: 9, direction: "right" }],
  },
  {
    id: "mansao",
    name: "Mansão",
    x1: 22,
    y1: 15,
    x2: 26,
    y2: 19,
    doors: [{ x: 21, y: 17, direction: "right" }],
  },
  {
    id: "cemiterio",
    name: "Cemitério",
    x1: 0,
    y1: 22,
    x2: 4,
    y2: 26,
    doors: [{ x: 2, y: 21, direction: "down" }],
  },
  {
    id: "estacao",
    name: "Estação de Trem",
    x1: 9,
    y1: 22,
    x2: 17,
    y2: 26,
    doors: [
      { x: 11, y: 21, direction: "down" },
      { x: 15, y: 21, direction: "down" },
    ],
  },
  {
    id: "boate",
    name: "Boate",
    x1: 22,
    y1: 22,
    x2: 26,
    y2: 26,
    doors: [{ x: 24, y: 21, direction: "down" }],
  },
  {
    id: "praca",
    name: "Praça Central",
    x1: 9,
    y1: 9,
    x2: 17,
    y2: 17,
    isPlaza: true,
    doors: [
      { x: 13, y: 8, direction: "down" },
      { x: 13, y: 18, direction: "up" },
      { x: 8, y: 13, direction: "right" },
      { x: 18, y: 13, direction: "left" },
    ],
  },
];
