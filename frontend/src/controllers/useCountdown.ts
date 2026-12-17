"use client";

import { useEffect, useEffectEvent, useState } from "react";

const TICK_MS = 1000;

export function useCountdown(
  key: string | number | null,
  seconds: number,
  paused: boolean,
  onExpire: () => void
): number | null {
  const [counter, setCounter] = useState({ key, remaining: seconds });
  if (counter.key !== key) setCounter({ key, remaining: seconds });

  const remaining = counter.key === key ? counter.remaining : seconds;
  const isRunning = key !== null && !paused && remaining > 0;
  const expire = useEffectEvent(onExpire);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setTimeout(
      () => setCounter((current) => ({ ...current, remaining: current.remaining - 1 })),
      TICK_MS
    );
    return () => clearTimeout(timer);
  }, [isRunning, remaining]);

  useEffect(() => {
    if (key !== null && remaining === 0) expire();
  }, [key, remaining]);

  return key === null ? null : remaining;
}
