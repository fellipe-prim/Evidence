import {
  BOARD_PLACES,
  GameEventType,
  type Card,
  type GameEvent,
  type GameState,
  type GameStatePlayer,
} from "@/models";
import type { GameLogEntry, GameLogType } from "@/views/game/GameLogView";

export interface HistoryContext {
  players: readonly GameStatePlayer[];
  myPlayerId: number;
  cards: readonly Card[];
}

const EVENT_CATEGORIES: Record<GameEventType, GameLogType> = {
  [GameEventType.GameStarted]: "system",
  [GameEventType.TurnStarted]: "system",
  [GameEventType.TurnSkipped]: "system",
  [GameEventType.PlayerLeft]: "system",
  [GameEventType.GameFinished]: "system",
  [GameEventType.DiceRolled]: "dice",
  [GameEventType.Moved]: "move",
  [GameEventType.EnteredPlace]: "move",
  [GameEventType.SuggestionMade]: "suggestion",
  [GameEventType.RefutationPassed]: "refutation",
  [GameEventType.CardShown]: "refutation",
  [GameEventType.NobodyRefuted]: "refutation",
  [GameEventType.AccusationMade]: "accusation",
};

export function placeName(placeId: string): string {
  return BOARD_PLACES.find((place) => place.id === placeId)?.name ?? placeId;
}

export function playerName(state: GameState, playerId: number | null): string {
  return nameOf({ players: state.players, myPlayerId: state.me.playerId, cards: [] }, playerId);
}

function nameOf(context: HistoryContext, playerId: number | null | undefined): string {
  if (playerId === context.myPlayerId) return "Você";
  return context.players.find((player) => player.id === playerId)?.username ?? "?";
}

function objectNameOf(context: HistoryContext, playerId: number | null | undefined): string {
  return playerId === context.myPlayerId ? "você" : nameOf(context, playerId);
}

function cardName(context: HistoryContext, cardId: number | null | undefined): string {
  return context.cards.find((card) => card.id === cardId)?.name ?? "?";
}

function trioText(context: HistoryContext, event: GameEvent): string {
  const { suspectCardId, weaponCardId, placeCardId } = event.payload;
  return `${cardName(context, suspectCardId)} com ${cardName(context, weaponCardId)} em ${cardName(context, placeCardId)}`;
}

function describeFinish(context: HistoryContext, event: GameEvent): string {
  const winner = nameOf(context, event.actorPlayerId);
  switch (event.payload.reason) {
    case "solved":
      return `Fim de jogo: ${winner} venceu.`;
    case "last_standing":
      return `Fim de jogo: ${winner} venceu por ser o único detetive restante.`;
    default:
      return "Fim de jogo: todos os detetives saíram.";
  }
}

export function describeEvent(context: HistoryContext, event: GameEvent): string {
  const actor = nameOf(context, event.actorPlayerId);
  const { payload } = event;

  switch (event.type) {
    case GameEventType.GameStarted:
      return "A partida começou.";
    case GameEventType.TurnStarted:
      return event.actorPlayerId === context.myPlayerId
        ? `Turno ${event.turnNumber}: sua vez.`
        : `Turno ${event.turnNumber}: vez de ${actor}.`;
    case GameEventType.TurnSkipped:
      return `${actor} está ausente; a vez passou.`;
    case GameEventType.DiceRolled:
      return `${actor} rolou ${payload.value} no dado (1d6).`;
    case GameEventType.Moved:
      return `${actor} andou até (${payload.x}, ${payload.y}).`;
    case GameEventType.EnteredPlace:
      return `${actor} entrou em ${placeName(payload.place ?? "")}.`;
    case GameEventType.SuggestionMade:
      return `${actor} palpitou: ${trioText(context, event)}.`;
    case GameEventType.RefutationPassed:
      return `${actor} não tinha nenhuma das cartas.`;
    case GameEventType.CardShown: {
      const target = objectNameOf(context, payload.suggesterId);
      const shown = payload.cardId
        ? `${actor} mostrou ${cardName(context, payload.cardId)} para ${target}`
        : `${actor} mostrou uma carta para ${target}`;
      return payload.automatic ? `${shown} (automático: estava ausente).` : `${shown}.`;
    }
    case GameEventType.NobodyRefuted:
      return "Ninguém pôde refutar o palpite.";
    case GameEventType.AccusationMade:
      return `${actor} acusou ${trioText(context, event)} ${
        payload.isCorrect ? "e solucionou o caso!" : "e errou: foi eliminado."
      }`;
    case GameEventType.PlayerLeft:
      return `${actor} saiu da partida; suas cartas foram reveladas.`;
    case GameEventType.GameFinished:
      return describeFinish(context, event);
  }
}

export function toLogEntries(
  context: HistoryContext,
  events: readonly GameEvent[]
): GameLogEntry[] {
  return events
    .map((event) => ({
      id: String(event.id),
      type: EVENT_CATEGORIES[event.type],
      message: describeEvent(context, event),
      timestamp: new Date(event.createdAt).toTimeString().slice(0, 8),
    }))
    .reverse();
}
