"use client";

export type GameLogType =
  | "system"
  | "dice"
  | "move"
  | "suggestion"
  | "refutation"
  | "accusation";

/** Single chronological event recorded in the match feed. */
export interface GameLogEntry {
  id: string;
  type: GameLogType;
  message: string;
  timestamp: string;
}

interface GameLogViewProps {
  entries: GameLogEntry[];
  onOpenHistory?: () => void;
}

export const LOG_TYPE_BADGES: Record<GameLogType, { label: string; className: string }> = {
  system: {
    label: "Sistema",
    className: "text-zinc-400 bg-zinc-800/80 border-zinc-700",
  },
  dice: {
    label: "Dado",
    className: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  },
  move: {
    label: "Movimento",
    className: "text-sky-300 bg-sky-500/10 border-sky-500/30",
  },
  suggestion: {
    label: "Palpite",
    className: "text-violet-300 bg-violet-500/10 border-violet-500/30",
  },
  refutation: {
    label: "Refutação",
    className: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  },
  accusation: {
    label: "Acusação",
    className: "text-red-300 bg-red-500/10 border-red-500/30",
  },
};

export function GameLogItem({ entry }: { entry: GameLogEntry }) {
  const badge = LOG_TYPE_BADGES[entry.type];
  return (
    <li className="space-y-1 rounded-xl border border-zinc-800/90 bg-zinc-950/90 px-3 py-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${badge.className}`}
        >
          {badge.label}
        </span>
        <span className="font-mono text-[10px] text-zinc-500">{entry.timestamp}</span>
      </div>
      <p className="leading-relaxed text-zinc-200">{entry.message}</p>
    </li>
  );
}

/**
 * Pure presentation view for the match activity log in the side panel.
 * Displays newest events first with category badges and timestamps.
 */
export function GameLogView({ entries, onOpenHistory }: GameLogViewProps) {
  return (
    <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-zinc-100">Histórico de Jogadas</h3>
        {onOpenHistory && (
          <button
            type="button"
            onClick={onOpenHistory}
            className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 transition hover:border-zinc-500"
          >
            Ver histórico completo
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="text-xs text-zinc-500">Nenhuma jogada registrada.</p>
      ) : (
        <ul className="max-h-52 space-y-2 overflow-y-auto pr-1">
          {entries.map((entry) => (
            <GameLogItem key={entry.id} entry={entry} />
          ))}
        </ul>
      )}
    </section>
  );
}
