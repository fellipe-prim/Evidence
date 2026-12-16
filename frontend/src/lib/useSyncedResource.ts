"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "./api";

interface SyncedResourceOptions<T> {
  key: string;
  load: () => Promise<T>;
  refresh: () => Promise<T>;
  intervalMs: number;
}

export function useSyncedResource<T>({
  key,
  load,
  refresh,
  intervalMs,
}: SyncedResourceOptions<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  const version = useRef(0);
  const stopped = useRef(false);
  const requests = useRef({ load, refresh });

  useEffect(() => {
    requests.current = { load, refresh };
  });

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    stopped.current = false;

    const schedule = () => {
      if (!cancelled) timer = setTimeout(poll, intervalMs);
    };

    const poll = async () => {
      const seen = version.current;
      try {
        const next = await requests.current.refresh();
        if (!cancelled && !stopped.current && seen === version.current) {
          setData(next);
        }
      } catch {}
      schedule();
    };

    requests.current.load().then(
      (first) => {
        if (cancelled) return;
        setData(first);
        schedule();
      },
      (error) => {
        if (!cancelled) setLoadError(getErrorMessage(error));
      },
    );

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [key, intervalMs]);

  const run = useCallback(async (name: string, action: () => Promise<T>) => {
    version.current += 1;
    setPendingAction(name);
    setActionError(null);
    try {
      const next = await action();
      version.current += 1;
      setData(next);
      return true;
    } catch (error) {
      setActionError(getErrorMessage(error));
      requests.current.refresh().then(setData, () => undefined);
      return false;
    } finally {
      setPendingAction(null);
    }
  }, []);

  const stop = useCallback(() => {
    stopped.current = true;
  }, []);

  return { data, loadError, actionError, pendingAction, run, stop };
}
