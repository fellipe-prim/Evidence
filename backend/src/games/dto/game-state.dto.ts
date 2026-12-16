import type { Card } from '../../cards/entities/card.entity';
import type { Game } from '../entities/game.entity';
import type { GamePlayer } from '../entities/game-player.entity';
import type { GameSolution } from '../entities/game-solution.entity';
import type { GameStatus } from '../enums/game-status.enum';
import type { TurnPhase } from '../enums/turn-phase.enum';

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
}

export interface GameStateSolution {
  suspect: Card;
  weapon: Card;
  place: Card;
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
  me: { playerId: number; hand: Card[] };
  solution: GameStateSolution | null;
}

export function toGameState(
  game: Game,
  players: readonly GamePlayer[],
  me: GamePlayer,
  hand: Card[],
  solution: GameSolution | null,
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
      .map(toGameStatePlayer),
    me: { playerId: me.id, hand },
    solution: solution
      ? {
          suspect: solution.suspectCard,
          weapon: solution.weaponCard,
          place: solution.placeCard,
        }
      : null,
  };
}

function toGameStatePlayer(player: GamePlayer): GameStatePlayer {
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
  };
}
