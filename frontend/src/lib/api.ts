const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export interface User {
  id: number;
  username: string;
  email: string | null;
  isGuest: boolean;
  createdAt: string;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly messages: string[],
  ) {
    super(messages.join("\n"));
  }
}

async function request<T>(path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method: body === undefined ? "GET" : "POST",
      credentials: "include",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, ["Não foi possível falar com o servidor. Ele está rodando?"]);
  }

  const data: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    throw new ApiError(response.status, toMessages(data));
  }
  return data as T;
}

function toMessages(data: unknown): string[] {
  const message = (data as { message?: unknown } | undefined)?.message;
  // Erros de validação vêm como "campo: mensagem"; mostramos só a mensagem.
  if (Array.isArray(message)) {
    return message.map((m) => String(m).replace(/^\w+: /, ""));
  }
  if (typeof message === "string") return [message];
  return ["Ocorreu um erro inesperado. Tente novamente."];
}

export const authApi = {
  me: () => request<User>("/auth/me"),
  login: (input: { email: string; password: string }) => request<User>("/auth/login", input),
  register: (input: { username: string; email: string; password: string }) =>
    request<User>("/auth/register", input),
  guest: (input: { username: string }) => request<User>("/auth/guest", input),
  logout: () => request<void>("/auth/logout", {}),
};
