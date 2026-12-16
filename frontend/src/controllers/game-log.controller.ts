import { BOARD_PLACES, type GameState, type GameStatePlayer } from "@/models";
import type { GameLogEntry, GameLogType } from "@/views/game/GameLogView";

export function createLogEntry(type: GameLogType, message: string): GameLogEntry {
  const now = new Date();
  return {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    message,
    timestamp: now.toTimeString().slice(0, 8),
  };
}

export function placeName(placeId: string): string {
  return BOARD_PLACES.find((place) => place.id === placeId)?.name ?? placeId;
}

export function playerName(state: GameState, playerId: number | null): string {
  if (playerId === state.me.playerId) return "Você";
  return state.players.find((player) => player.id === playerId)?.username ?? "?";
}

function describeMove(
  name: string,
  before: GameStatePlayer,
  after: GameStatePlayer
): string | null {
  if (after.place && after.place !== before.place) {
    return `${name} entrou em ${placeName(after.place)}.`;
  }
  if (after.posX === before.posX && after.posY === before.posY) return null;
  return before.place
    ? `${name} saiu de ${placeName(before.place)} e foi até (${after.posX}, ${after.posY}).`
    : `${name} andou até (${after.posX}, ${after.posY}).`;
}

export function describeStateChange(
  prev: GameState | null,
  next: GameState
): GameLogEntry[] {
  const turnOf = () => playerName(next, next.currentPlayerId);
  const turnLabel = () =>
    next.currentPlayerId === next.me.playerId
      ? `Turno ${next.turnNumber}: sua vez.`
      : `Turno ${next.turnNumber}: vez de ${turnOf()}.`;

  if (!prev) {
    return [createLogEntry("system", `Partida em andamento. ${turnLabel()}`)];
  }

  const entries: GameLogEntry[] = [];

  if (next.diceValue !== null && next.diceValue !== prev.diceValue) {
    entries.push(
      createLogEntry(
        "dice",
        `${turnOf()} rolou ${next.diceValue} no dado (1d6).`
      )
    );
  }

  for (const after of next.players) {
    const before = prev.players.find((player) => player.id === after.id);
    const message = before && describeMove(playerName(next, after.id), before, after);
    if (message) entries.push(createLogEntry("move", message));
  }

  if (next.turnNumber !== prev.turnNumber) {
    entries.push(createLogEntry("system", turnLabel()));
  }

  return entries;
}
