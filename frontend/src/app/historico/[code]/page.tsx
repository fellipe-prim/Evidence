"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
import type { User } from "@/models";
import { MatchHistoryView } from "@/views";

interface HistoricoPageProps {
  params: Promise<{ code: string }>;
}

export default function HistoricoPage({ params }: HistoricoPageProps) {
  const { code } = use(params);
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    authApi
      .me()
      .then(setUser)
      .catch(() => router.replace("/login"));
  }, [router]);

  if (!user) {
    return (
      <main className="flex flex-1 items-center justify-center bg-zinc-950 text-zinc-400">
        Carregando...
      </main>
    );
  }

  return <MatchHistoryView roomCode={code} />;
}
