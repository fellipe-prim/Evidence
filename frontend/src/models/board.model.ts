/** Square dimension of the city street grid (20x20 tiles, indices 0..19). */
export const BOARD_GRID_SIZE = 20;

/** Coordinate of a street tile on the board. */
export interface BoardCoord {
  x: number;
  y: number;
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
  /** Flags the central plaza in the middle of the map. */
  isPlaza?: boolean;
  /** Adjacent street tiles that act as entrance/exit doors for this place. */
  doors: BoardCoord[];
}

/** Base city layout: 10 perimeter places + Praça Central in the center. */
export const BOARD_PLACES: BoardPlace[] = [
  {
    id: "restaurante",
    name: "Restaurante",
    x1: 0,
    y1: 0,
    x2: 4,
    y2: 3,
    doors: [{ x: 4, y: 4 }],
  },
  {
    id: "hotel",
    name: "Hotel",
    x1: 7,
    y1: 0,
    x2: 12,
    y2: 3,
    doors: [
      { x: 7, y: 4 },
      { x: 12, y: 4 },
    ],
  },
  {
    id: "hospital",
    name: "Hospital",
    x1: 15,
    y1: 0,
    x2: 19,
    y2: 3,
    doors: [{ x: 15, y: 4 }],
  },
  {
    id: "banco",
    name: "Banco",
    x1: 0,
    y1: 6,
    x2: 3,
    y2: 9,
    doors: [{ x: 4, y: 7 }],
  },
  {
    id: "floricultura",
    name: "Floricultura",
    x1: 0,
    y1: 11,
    x2: 3,
    y2: 14,
    doors: [{ x: 4, y: 12 }],
  },
  {
    id: "prefeitura",
    name: "Prefeitura",
    x1: 16,
    y1: 6,
    x2: 19,
    y2: 9,
    doors: [{ x: 15, y: 7 }],
  },
  {
    id: "mansao",
    name: "Mansão",
    x1: 16,
    y1: 11,
    x2: 19,
    y2: 14,
    doors: [{ x: 15, y: 12 }],
  },
  {
    id: "cemiterio",
    name: "Cemitério",
    x1: 0,
    y1: 16,
    x2: 4,
    y2: 19,
    doors: [{ x: 4, y: 15 }],
  },
  {
    id: "estacao",
    name: "Estação de Trem",
    x1: 7,
    y1: 16,
    x2: 12,
    y2: 19,
    doors: [
      { x: 8, y: 15 },
      { x: 11, y: 15 },
    ],
  },
  {
    id: "boate",
    name: "Boate",
    x1: 15,
    y1: 16,
    x2: 19,
    y2: 19,
    doors: [{ x: 15, y: 15 }],
  },
  {
    id: "praca",
    name: "Praça Central",
    x1: 7,
    y1: 7,
    x2: 12,
    y2: 12,
    isPlaza: true,
    doors: [
      { x: 9, y: 6 },
      { x: 10, y: 13 },
    ],
  },
];
