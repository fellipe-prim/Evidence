"use client";

import type { GameLogEntry } from "./GameLogView";
import { HistoryList } from "./HistoryList";

interface HistoryModalProps {
  entries: GameLogEntry[];
  onClose: () => void;
}

export function HistoryModal({ entries, onClose }: HistoryModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-zinc-700 bg-zinc-900 p-5 text-zinc-100 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
              Investigação
            </p>
            <h2 className="text-lg font-bold">Histórico completo</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-400 transition hover:text-zinc-100"
          >
            ✕
          </button>
        </div>
        <HistoryList entries={entries} />
      </div>
    </div>
  );
}
