"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
import type { User } from "@/models";
import { BoardView } from "@/views";

interface JogoPageProps {
  params: Promise<{ code: string }>;
}

/** Protected match route that verifies authentication before rendering `BoardView`. */
export default function JogoPage({ params }: JogoPageProps) {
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
        Carregando partida...
      </main>
    );
  }

  return <BoardView roomCode={code} />;
}
