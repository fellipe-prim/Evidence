"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError, authApi } from "@/lib/api";
import { EvidenceLogoMark } from "@/views/brand/EvidenceLogo";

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
    "w-full rounded-xl border border-stone-700/80 bg-black/55 px-3.5 py-2.5 text-sm text-[#f3ead8] placeholder:text-stone-500 outline-none transition focus:border-amber-400/70 focus:ring-1 focus:ring-amber-400/35";

  return (
    <main
      className="relative flex min-h-dvh flex-1 items-center justify-center overflow-hidden p-6 text-[#f3ead8]"
      style={{
        background:
          "radial-gradient(circle at center, #251d17 0%, #100d0b 75%)",
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl border border-amber-400/25 bg-[#14100d]/95 p-7 shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-md">
        {/* Dossier header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <EvidenceLogoMark className="mb-2.5 h-14 w-14 drop-shadow-[0_6px_18px_rgba(212,162,76,0.28)]" />
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-300/75">
            Dossiê Confidencial
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold tracking-wider text-[#f5ebd6]">
            EVIDENCE
          </h1>
          <p className="mt-1.5 text-xs text-stone-400">
            Identifique-se para entrar na investigação com seus amigos.
          </p>
        </div>

        {/* Mode tabs */}
        <div className="mb-6 grid grid-cols-3 gap-1 rounded-xl border border-amber-400/20 bg-black/50 p-1 text-xs">
          {TABS.map((tab) => (
            <button
              key={tab.mode}
              type="button"
              onClick={() => changeMode(tab.mode)}
              className={`cursor-pointer rounded-lg py-2 transition ${
                mode === tab.mode
                  ? "bg-[#d4a24c] font-bold text-stone-950 shadow"
                  : "font-medium text-stone-400 hover:text-amber-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode !== "login" && (
            <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-300">
              Apelido
              <input
                className={inputClass}
                placeholder="Ex.: DetetiveSilva"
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
              <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-300">
                E-mail
                <input
                  className={inputClass}
                  placeholder="voce@exemplo.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-300">
                Senha
                <input
                  className={inputClass}
                  placeholder={mode === "register" ? "Mínimo 8 caracteres" : "••••••••"}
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
            <ul className="rounded-xl border border-red-500/40 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200">
              {errors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 cursor-pointer rounded-xl bg-[#d4a24c] py-2.5 text-sm font-bold text-stone-950 shadow-lg transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Aguarde..." : TABS.find((t) => t.mode === mode)?.label}
          </button>
        </form>
      </div>
    </main>
  );
}
