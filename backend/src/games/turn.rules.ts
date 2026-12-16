import { randomInt } from 'node:crypto';

interface TurnPlayer {
  id: number;
  turnOrder: number;
  isEliminated: boolean;
}

export function rollDie(): number {
  return randomInt(1, 7);
}

export function nextTurnPlayer<P extends TurnPlayer>(
  players: readonly P[],
  currentPlayerId: number,
): P {
  const order = [...players].sort((a, b) => a.turnOrder - b.turnOrder);
  const start = order.findIndex((player) => player.id === currentPlayerId);

  for (let step = 1; step <= order.length; step++) {
    const candidate = order[(start + step) % order.length];
    if (!candidate.isEliminated) return candidate;
  }
  return order[start];
}
