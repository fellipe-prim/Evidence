import type { Accusation } from '../../accusations/entities/accusation.entity';
import type { Card } from '../../cards/entities/card.entity';
import type { Suggestion } from '../../suggestions/entities/suggestion.entity';
import type { ResponseResult } from '../../suggestions/enums/response-result.enum';
import type { Game } from '../entities/game.entity';
import type { GamePlayer } from '../entities/game-player.entity';
import type { GameSolution } from '../entities/game-solution.entity';
import type { GameStatus } from '../enums/game-status.enum';
import { TurnPhase } from '../enums/turn-phase.enum';
import { isAway } from '../presence.rules';

export interface GameStateDetective {
  id: number;
  slug: string;
  name: string;
  color: string;
}

export interface GameStatePlayer {
  id: number;
  userId: number;
  username: string;
  turnOrder: number;
  detective: GameStateDetective;
  place: string | null;
  posX: number | null;
  posY: number | null;
  isEliminated: boolean;
  hasLeft: boolean;
  isAway: boolean;
  revealedHand: Card[];
  handCount: number;
}

export interface GameStateSolution {
  suspect: Card;
  weapon: Card;
  place: Card;
}

export interface GameStateSuggestionResponse {
  playerId: number;
  result: ResponseResult;
  shownCard: Card | null;
}

export interface GameStateSuggestion {
  id: number;
  turnNumber: number;
  playerId: number;
  suspect: Card;
  weapon: Card;
  place: Card;
  responses: GameStateSuggestionResponse[];
  pendingPlayerId: number | null;
}

export interface GameStateAccusation {
  id: number;
  turnNumber: number;
  playerId: number;
  suspect: Card;
  weapon: Card;
  place: Card;
  isCorrect: boolean;
}

export interface GameStateExtras {
  hand: Card[];
  handCounts: ReadonlyMap<number, number>;
  seenCards: Card[];
  solution: GameSolution | null;
  lastSuggestion: Suggestion | null;
  accusations: Accusation[];
  revealedHands: ReadonlyMap<number, Card[]>;
  lastEventId: number;
  now: Date;
}

export interface GameState {
  code: string;
  status: GameStatus;
  turnNumber: number;
  turnPhase: TurnPhase;
  diceValue: number | null;
  currentPlayerId: number | null;
  winnerPlayerId: number | null;
  players: GameStatePlayer[];
  me: { playerId: number; hand: Card[]; seenCards: Card[] };
  lastSuggestion: GameStateSuggestion | null;
  accusations: GameStateAccusation[];
  solution: GameStateSolution | null;
  lastEventId: number;
}

export function toGameState(
  game: Game,
  players: readonly GamePlayer[],
  me: GamePlayer,
  {
    hand,
    handCounts,
    seenCards,
    solution,
    lastSuggestion,
    accusations,
    revealedHands,
    lastEventId,
    now,
  }: GameStateExtras,
): GameState {
  return {
    code: game.code,
    status: game.status,
    turnNumber: game.currentTurnNumber,
    turnPhase: game.turnPhase,
    diceValue: game.diceValue,
    currentPlayerId: game.currentTurnPlayerId,
    winnerPlayerId: game.winnerPlayerId,
    players: [...players]
      .sort((a, b) => a.turnOrder - b.turnOrder)
      .map((player) =>
        toGameStatePlayer(
          player,
          revealedHands.get(player.id) ?? [],
          handCounts.get(player.id) ?? 0,
          now,
        ),
      ),
    me: { playerId: me.id, hand, seenCards },
    lastSuggestion: lastSuggestion
      ? toGameStateSuggestion(lastSuggestion, game, me.id)
      : null,
    accusations: accusations.map(toGameStateAccusation),
    solution: solution
      ? {
          suspect: solution.suspectCard,
          weapon: solution.weaponCard,
          place: solution.placeCard,
        }
      : null,
    lastEventId,
  };
}

function toGameStateSuggestion(
  suggestion: Suggestion,
  game: Game,
  myPlayerId: number,
): GameStateSuggestion {
  const isActive =
    game.turnPhase === TurnPhase.WaitingRefutation &&
    suggestion.turnNumber === game.currentTurnNumber;
  const isAuthor = suggestion.gamePlayerId === myPlayerId;

  return {
    id: suggestion.id,
    turnNumber: suggestion.turnNumber,
    playerId: suggestion.gamePlayerId,
    suspect: suggestion.suspectCard,
    weapon: suggestion.weaponCard,
    place: suggestion.placeCard,
    responses: [...suggestion.responses]
      .sort((a, b) => a.responseOrder - b.responseOrder)
      .map((response) => ({
        playerId: response.responderPlayerId,
        result: response.result,
        shownCard:
          isAuthor || response.responderPlayerId === myPlayerId
            ? response.shownCard
            : null,
      })),
    pendingPlayerId: isActive ? game.pendingResponderPlayerId : null,
  };
}

function toGameStateAccusation(accusation: Accusation): GameStateAccusation {
  return {
    id: accusation.id,
    turnNumber: accusation.turnNumber,
    playerId: accusation.gamePlayerId,
    suspect: accusation.suspectCard,
    weapon: accusation.weaponCard,
    place: accusation.placeCard,
    isCorrect: accusation.isCorrect,
  };
}

function toGameStatePlayer(
  player: GamePlayer,
  revealedHand: Card[],
  handCount: number,
  now: Date,
): GameStatePlayer {
  const { id, slug, name, color } = player.detective;
  return {
    id: player.id,
    userId: player.userId,
    username: player.user.username,
    turnOrder: player.turnOrder,
    detective: { id, slug, name, color },
    place: player.currentPlaceCard?.slug ?? null,
    posX: player.posX,
    posY: player.posY,
    isEliminated: player.isEliminated,
    hasLeft: player.leftAt !== null,
    isAway: isAway(player, now),
    revealedHand,
    handCount,
  };
}
