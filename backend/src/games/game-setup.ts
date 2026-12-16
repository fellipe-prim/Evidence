import { randomInt } from 'node:crypto';
import { CardType } from '../cards/enums/card-type.enum';

export const MIN_PLAYERS_TO_START = 3;

interface SetupCard {
  id: number;
  type: CardType;
}

export interface Solution {
  suspectCardId: number;
  weaponCardId: number;
  placeCardId: number;
}

export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function drawSolution<C extends SetupCard>(
  cards: readonly C[],
): { solution: Solution; rest: C[] } {
  const pick = (type: CardType): C => {
    const ofType = cards.filter((card) => card.type === type);
    if (ofType.length === 0) {
      throw new Error(`Nenhuma carta do tipo "${type}". O seed foi rodado?`);
    }
    return ofType[randomInt(ofType.length)];
  };

  const suspect = pick(CardType.Suspect);
  const weapon = pick(CardType.Weapon);
  const place = pick(CardType.Place);
  const chosen = new Set([suspect.id, weapon.id, place.id]);

  return {
    solution: {
      suspectCardId: suspect.id,
      weaponCardId: weapon.id,
      placeCardId: place.id,
    },
    rest: shuffle(cards.filter((card) => !chosen.has(card.id))),
  };
}

export function deal<P, C>(players: readonly P[], cards: readonly C[]): C[][] {
  const hands: C[][] = players.map(() => []);
  cards.forEach((card, index) => hands[index % players.length].push(card));
  return hands;
}
