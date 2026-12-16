"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError, authApi } from "@/lib/api";

type Mode = "guest" | "login" | "register";

const TABS: { mode: Mode; label: string }[] = [
  { mode: "guest", label: "Convidado" },
  { mode: "login", label: "Entrar" },
  { mode: "register", label: "Criar conta" },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("guest");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  function changeMode(next: Mode) {
    setMode(next);
    setErrors([]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrors([]);
    try {
      if (mode === "guest") await authApi.guest({ username });
      if (mode === "login") await authApi.login({ email, password });
      if (mode === "register") await authApi.register({ username, email, password });
      router.replace("/");
    } catch (error) {
      setErrors(error instanceof ApiError ? error.messages : ["Ocorreu um erro inesperado."]);
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-900";

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-xl border border-zinc-200 p-6 shadow-sm">
        <h1 className="mb-1 text-2xl font-bold">Evidence</h1>
        <p className="mb-6 text-sm text-zinc-500">Entre para jogar com seus amigos.</p>

        <div className="mb-6 grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 text-sm">
          {TABS.map((tab) => (
            <button
              key={tab.mode}
              type="button"
              onClick={() => changeMode(tab.mode)}
              className={`rounded-md py-1.5 ${
                mode === tab.mode ? "bg-white font-medium shadow-sm" : "text-zinc-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode !== "login" && (
            <label className="flex flex-col gap-1 text-sm">
              Apelido
              <input
                className={inputClass}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
                minLength={3}
                maxLength={20}
              />
            </label>
          )}

          {mode !== "guest" && (
            <>
              <label className="flex flex-col gap-1 text-sm">
                E-mail
                <input
                  className={inputClass}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                Senha
                <input
                  className={inputClass}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                  minLength={mode === "register" ? 8 : undefined}
                />
              </label>
            </>
          )}

          {errors.length > 0 && (
            <ul className="rounded-md bg-red-50 p-3 text-sm text-red-700">
              {errors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-zinc-900 py-2 font-medium text-white disabled:opacity-50"
          >
            {submitting ? "Aguarde..." : TABS.find((t) => t.mode === mode)?.label}
          </button>
        </form>
      </div>
    </main>
  );
}
