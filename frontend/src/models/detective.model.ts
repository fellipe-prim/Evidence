/** Detective skin selected by a user in the lobby (separate from suspect cards). */
export interface Detective {
  id: number;
  name: string;
  description: string;
  /** Pawn color shown on the board and lobby list. */
  color: string;
  /** Optional skin illustration URL populated by the future detectives CRUD. */
  avatarUrl?: string | null;
}

/** Temporary mock detective skins until the detectives CRUD is implemented. */
export const MOCK_DETECTIVES: Detective[] = [
  {
    id: 1,
    name: "Detetive Carmesim",
    description: "Sobretudo vermelho e lupa clássica",
    color: "#dc2626",
  },
  {
    id: 2,
    name: "Detetive Âmbar",
    description: "Chapéu fedora e capa mostarda",
    color: "#d97706",
  },
  {
    id: 3,
    name: "Detetive Safira",
    description: "Terno azul-marinho e caderno de pistas",
    color: "#2563eb",
  },
  {
    id: 4,
    name: "Detetive Esmeralda",
    description: "Capa verde-escuro e lanterna",
    color: "#16a34a",
  },
  {
    id: 5,
    name: "Detetive Violeta",
    description: "Estilo noir roxo com cachimbo",
    color: "#9333ea",
  },
  {
    id: 6,
    name: "Detetive Prata",
    description: "Trench coat claro e óculos escuros",
    color: "#e4e4e7",
  },
];

