/** Detective skin selected by a user in the lobby (separate from suspect cards). */
export interface Detective {
  id: number;
  name: string;
  description: string;
  /** Pawn color shown on the board and lobby list. */
  color: string;
  /** Skin portrait URL stored under `public/detectives/` (or returned by future CRUD). */
  avatarUrl?: string | null;
}

/** Temporary mock detective skins until the detectives CRUD is implemented. */
export const MOCK_DETECTIVES: Detective[] = [
  {
    id: 1,
    name: "Detetive Carmesim",
    description: "Sobretudo bordô e olhar calculista",
    color: "#dc2626",
    avatarUrl: "/detectives/carmesim.jpg",
  },
  {
    id: 2,
    name: "Detetive Âmbar",
    description: "Veterano de chapéu fedora e capa mostarda",
    color: "#d97706",
    avatarUrl: "/detectives/ambar.jpg",
  },
  {
    id: 3,
    name: "Detetive Safira",
    description: "Analítico de terno azul-marinho",
    color: "#2563eb",
    avatarUrl: "/detectives/safira.jpg",
  },
  {
    id: 4,
    name: "Detetive Esmeralda",
    description: "Boina clássica e sobretudo verde-escuro",
    color: "#16a34a",
    avatarUrl: "/detectives/esmeralda.jpg",
  },
  {
    id: 5,
    name: "Detetive Violeta",
    description: "Comissário veterano de casaco escuro",
    color: "#9333ea",
    avatarUrl: "/detectives/violeta.jpg",
  },
  {
    id: 6,
    name: "Detetive Prata",
    description: "Agente infiltrada de óculos escuros",
    color: "#e4e4e7",
    avatarUrl: "/detectives/prata.jpg",
  },
];
