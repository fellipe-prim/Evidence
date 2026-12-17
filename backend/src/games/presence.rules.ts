import type { GamePlayer } from './entities/game-player.entity';

export const ABSENCE_TIMEOUT_MS = 60_000;
export const HEARTBEAT_THROTTLE_MS = 5_000;

export function isAway(
  player: Pick<GamePlayer, 'leftAt' | 'lastSeenAt'>,
  now: Date,
): boolean {
  if (player.leftAt !== null) return false;
  return (
    player.lastSeenAt === null ||
    now.getTime() - player.lastSeenAt.getTime() > ABSENCE_TIMEOUT_MS
  );
}
