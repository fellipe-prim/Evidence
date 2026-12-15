/** Represents a registered or guest user (mirrors `users`). */
export interface User {
  id: number;
  username: string;
  email: string | null;
  /** True when joining with a nickname only, without a permanent account. */
  isGuest: boolean;
  createdAt: string;
}
