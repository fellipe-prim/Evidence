import type {
  Card,
  Detective,
  GameEvent,
  GameState,
  LobbyRoomState,
  MyGame,
  NoteMark,
  SavedNote,
  User,
} from "@/models";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:3000");

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly messages: string[],
  ) {
    super(messages.join("\n"));
  }
}

export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Ocorreu um erro inesperado. Tente novamente.";
}

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

async function request<T>(path: string, body?: unknown, method?: Method): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method: method ?? (body === undefined ? "GET" : "POST"),
      credentials: "include",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, ["Não foi possível falar com o servidor. Ele está rodando?"]);
  }

  const data: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    throw new ApiError(response.status, toMessages(data));
  }
  return data as T;
}

function toMessages(data: unknown): string[] {
  const message = (data as { message?: unknown } | undefined)?.message;
  // Erros de validação vêm como "campo: mensagem"; mostramos só a mensagem.
  if (Array.isArray(message)) {
    return message.map((m) => String(m).replace(/^\w+: /, ""));
  }
  if (typeof message === "string") return [message];
  return ["Ocorreu um erro inesperado. Tente novamente."];
}

export const authApi = {
  me: () => request<User>("/auth/me"),
  login: (input: { email: string; password: string }) => request<User>("/auth/login", input),
  register: (input: { username: string; email: string; password: string }) =>
    request<User>("/auth/register", input),
  guest: (input: { username: string }) => request<User>("/auth/guest", input),
  logout: () => request<void>("/auth/logout", {}),
};

export const detectivesApi = {
  list: () => request<Detective[]>("/detectives"),
};

export const cardsApi = {
  list: () => request<Card[]>("/cards"),
};

const roomPath = (code: string) => `/games/${encodeURIComponent(code)}`;

export const gamesApi = {
  create: (detectiveId?: number) => request<LobbyRoomState>("/games", { detectiveId }),
  get: (code: string) => request<LobbyRoomState>(roomPath(code)),
  join: (code: string, detectiveId?: number) =>
    request<LobbyRoomState>(`${roomPath(code)}/join`, { detectiveId }),
  changeDetective: (code: string, detectiveId: number) =>
    request<LobbyRoomState>(`${roomPath(code)}/me`, { detectiveId }, "PATCH"),
  start: (code: string) => request<LobbyRoomState>(`${roomPath(code)}/start`, {}),
  leave: (code: string) => request<void>(`${roomPath(code)}/leave`, {}),
  mine: () => request<MyGame[]>("/games/mine"),
};

export const gamePlayApi = {
  state: (code: string) => request<GameState>(`${roomPath(code)}/state`),
  rollDice: (code: string) => request<GameState>(`${roomPath(code)}/turn/roll`, {}),
  move: (code: string, x: number, y: number) =>
    request<GameState>(`${roomPath(code)}/turn/move`, { x, y }),
  enterPlace: (code: string, place: string) =>
    request<GameState>(`${roomPath(code)}/turn/enter`, { place }),
  endTurn: (code: string) => request<GameState>(`${roomPath(code)}/turn/end`, {}),
  suggest: (code: string, suspectCardId: number, weaponCardId: number) =>
    request<GameState>(`${roomPath(code)}/suggestions`, { suspectCardId, weaponCardId }),
  respond: (code: string, cardId: number) =>
    request<GameState>(`${roomPath(code)}/suggestions/respond`, { cardId }),
  events: (code: string, after = 0) =>
    request<GameEvent[]>(`${roomPath(code)}/events?after=${after}`),
  abandon: (code: string) => request<GameState>(`${roomPath(code)}/abandon`, {}),
  accuse: (code: string, suspectCardId: number, weaponCardId: number, placeCardId: number) =>
    request<GameState>(`${roomPath(code)}/accusations`, {
      suspectCardId,
      weaponCardId,
      placeCardId,
    }),
};

export const notesApi = {
  list: (code: string) => request<SavedNote[]>(`${roomPath(code)}/notes`),
  save: (code: string, cardId: number, note: { mark: NoteMark; customNote: string | null }) =>
    request<SavedNote>(`${roomPath(code)}/notes/${cardId}`, note, "PUT"),
  clear: (code: string) => request<void>(`${roomPath(code)}/notes`, undefined, "DELETE"),
};
