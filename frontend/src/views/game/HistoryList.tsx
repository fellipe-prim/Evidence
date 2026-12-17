"use client";

import { useState } from "react";
import { GameLogItem, type GameLogEntry, type GameLogType } from "./GameLogView";

interface HistoryFilter {
  id: string;
  label: string;
  types: readonly GameLogType[] | null;
}

const FILTERS: readonly HistoryFilter[] = [
  { id: "all", label: "Tudo", types: null },
  { id: "moves", label: "Movimentos", types: ["dice", "move"] },
  { id: "suggestions", label: "Palpites", types: ["suggestion", "refutation"] },
  { id: "accusations", label: "Acusações", types: ["accusation"] },
  { id: "system", label: "Turnos", types: ["system"] },
];

interface HistoryListProps {
  entries: GameLogEntry[];
  maxHeightClassName?: string;
}

export function HistoryList({ entries, maxHeightClassName = "max-h-[60vh]" }: HistoryListProps) {
  const [filterId, setFilterId] = useState(FILTERS[0].id);
  const filter = FILTERS.find((item) => item.id === filterId) ?? FILTERS[0];
  const visible = filter.types
    ? entries.filter((entry) => filter.types?.includes(entry.type))
    : entries;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilterId(item.id)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
              item.id === filter.id
                ? "border-amber-400 bg-amber-400/15 text-amber-200"
                : "border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-zinc-500"
            }`}
          >
            {item.label}
          </button>
        ))}
        <span className="ml-auto self-center font-mono text-[11px] text-zinc-500">
          {visible.length} {visible.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      {visible.length === 0 ? (
        <p className="text-xs text-zinc-500">Nenhum registro nesta categoria.</p>
      ) : (
        <ul className={`space-y-2 overflow-y-auto pr-1 ${maxHeightClassName}`}>
          {visible.map((entry) => (
            <GameLogItem key={entry.id} entry={entry} />
          ))}
        </ul>
      )}
    </div>
  );
}
