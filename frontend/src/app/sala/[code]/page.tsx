"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
import type { User } from "@/models";
import { LobbyView } from "@/views";

interface SalaPageProps {
  params: Promise<{ code: string }>;
}

/** Protected lobby route that loads the authenticated user before rendering `LobbyView`. */
export default function SalaPage({ params }: SalaPageProps) {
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
        Carregando sala...
      </main>
    );
  }

  return <LobbyView roomCode={code} currentUser={user} />;
}
