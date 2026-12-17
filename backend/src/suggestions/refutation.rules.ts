interface RefutationPlayer {
  id: number;
  turnOrder: number;
}

export interface RefutationPlan {
  passedPlayerIds: number[];
  responderId: number | null;
}

export function planRefutation(
  players: readonly RefutationPlayer[],
  suggesterId: number,
  holdings: ReadonlyMap<number, ReadonlySet<number>>,
  cardIds: readonly number[],
): RefutationPlan {
  const order = [...players].sort((a, b) => a.turnOrder - b.turnOrder);
  const start = order.findIndex((player) => player.id === suggesterId);
  const passedPlayerIds: number[] = [];

  for (let step = 1; step < order.length; step++) {
    const player = order[(start + step) % order.length];
    const hand = holdings.get(player.id);
    if (cardIds.some((cardId) => hand?.has(cardId))) {
      return { passedPlayerIds, responderId: player.id };
    }
    passedPlayerIds.push(player.id);
  }

  return { passedPlayerIds, responderId: null };
}
