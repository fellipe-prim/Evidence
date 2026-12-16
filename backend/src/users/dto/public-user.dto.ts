import type { User } from '../entities/user.entity';

export interface PublicUser {
  id: number;
  username: string;
  email: string | null;
  isGuest: boolean;
  createdAt: Date;
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    isGuest: user.isGuest,
    createdAt: user.createdAt,
  };
}
