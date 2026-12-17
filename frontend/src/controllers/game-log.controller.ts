import {
  BOARD_PLACES,
  GameStatus,
  ResponseResult,
  type GameState,
  type GameStatePlayer,
  type GameStateSuggestion,
  type GameStateSuggestionResponse,
} from "@/models";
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

function objectName(state: GameState, playerId: number): string {
  return playerId === state.me.playerId ? "você" : playerName(state, playerId);
}

function describeResponse(
  state: GameState,
  suggestion: GameStateSuggestion,
  response: GameStateSuggestionResponse
): string {
  const name = playerName(state, response.playerId);
  if (response.result === ResponseResult.Passed) {
    return `${name} não tinha nenhuma das cartas.`;
  }
  const target = objectName(state, suggestion.playerId);
  return response.shownCard
    ? `${name} mostrou ${response.shownCard.name} para ${target}.`
    : `${name} mostrou uma carta para ${target}.`;
}

function describeSuggestion(
  prev: GameState,
  next: GameState
): GameLogEntry[] {
  const suggestion = next.lastSuggestion;
  if (!suggestion) return [];

  const isNew = suggestion.id !== prev.lastSuggestion?.id;
  const known = isNew ? 0 : (prev.lastSuggestion?.responses.length ?? 0);
  const entries: GameLogEntry[] = [];

  if (isNew) {
    entries.push(
      createLogEntry(
        "suggestion",
        `${playerName(next, suggestion.playerId)} palpitou: ${suggestion.suspect.name} com ${suggestion.weapon.name} em ${suggestion.place.name}.`
      )
    );
  }

  const added = suggestion.responses.slice(known);
  for (const response of added) {
    entries.push(createLogEntry("refutation", describeResponse(next, suggestion, response)));
  }

  const nobodyRefuted =
    added.length > 0 &&
    suggestion.responses.length === next.players.length - 1 &&
    suggestion.responses.every((response) => response.result === ResponseResult.Passed);
  if (nobodyRefuted) {
    entries.push(createLogEntry("refutation", "Ninguém pôde refutar o palpite."));
  }

  return entries;
}

function describeAccusations(prev: GameState, next: GameState): GameLogEntry[] {
  const knownIds = new Set(prev.accusations.map((accusation) => accusation.id));
  return next.accusations
    .filter((accusation) => !knownIds.has(accusation.id))
    .map((accusation) => {
      const name = playerName(next, accusation.playerId);
      const outcome = accusation.isCorrect
        ? "e solucionou o caso!"
        : "e errou: foi eliminado.";
      return createLogEntry(
        "accusation",
        `${name} acusou ${accusation.suspect.name} com ${accusation.weapon.name} em ${accusation.place.name} ${outcome}`
      );
    });
}

function describeGameOver(state: GameState): string {
  const winner = playerName(state, state.winnerPlayerId);
  const solvedIt = state.accusations.some(
    (accusation) => accusation.isCorrect && accusation.playerId === state.winnerPlayerId
  );
  return solvedIt
    ? `Fim de jogo: ${winner} venceu.`
    : `Fim de jogo: ${winner} venceu por ser o único detetive restante.`;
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
    return [
      createLogEntry(
        "system",
        next.status === GameStatus.Finished
          ? describeGameOver(next)
          : `Partida em andamento. ${turnLabel()}`
      ),
    ];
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

  entries.push(...describeSuggestion(prev, next));
  entries.push(...describeAccusations(prev, next));

  if (next.status === GameStatus.Finished && prev.status !== GameStatus.Finished) {
    entries.push(createLogEntry("system", describeGameOver(next)));
  } else if (next.turnNumber !== prev.turnNumber) {
    entries.push(createLogEntry("system", turnLabel()));
  }

  return entries;
}
