"use client";

import { useEffect, useRef, useState } from "react";
import { gamePlayApi } from "@/lib/api";
import type { GameEvent } from "@/models";

export function useGameEvents(code: string, lastEventId: number | undefined) {
  const [events, setEvents] = useState<GameEvent[]>([]);
  const isFetching = useRef(false);
  const knownId = events.at(-1)?.id ?? 0;

  useEffect(() => {
    if (lastEventId === undefined || lastEventId <= knownId || isFetching.current) return;
    isFetching.current = true;
    gamePlayApi
      .events(code, knownId)
      .then(
        (fresh) =>
          setEvents((current) => {
            const lastId = current.at(-1)?.id ?? 0;
            return [...current, ...fresh.filter((event) => event.id > lastId)];
          }),
        () => undefined
      )
      .finally(() => {
        isFetching.current = false;
      });
  }, [code, lastEventId, knownId]);

  return events;
}
