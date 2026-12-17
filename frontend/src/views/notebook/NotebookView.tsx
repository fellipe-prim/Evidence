"use client";

import { useState } from "react";
import { CardType, NoteMark, type Card } from "@/models";
import { useNotebookController } from "@/controllers";

interface NotebookViewProps {
  cards: Card[];
  roomCode: string;
  gamePlayerId: number;
  knownCardIds: ReadonlySet<number>;
}

const CATEGORY_TABS: { type: CardType; label: string }[] = [
  { type: CardType.Suspect, label: "Suspeitos" },
  { type: CardType.Weapon, label: "Armas" },
  { type: CardType.Place, label: "Locais" },
];

const MARK_STYLES: Record<
  NoteMark,
  { label: string; className: string }
> = {
  [NoteMark.Unknown]: {
    label: "?",
    className: "border-zinc-700 bg-zinc-900 text-zinc-400",
  },
  [NoteMark.HasCard]: {
    label: "✓ Descartada",
    className: "border-emerald-700/60 bg-emerald-950/70 text-emerald-300",
  },
  [NoteMark.Suspect]: {
    label: "! Suspeita",
    className: "border-red-700/60 bg-red-950/70 text-red-300",
  },
};

/**
 * Pure presentation view for the player's private deduction notebook.
 * Mirrors `player_notes` with status cycling and optional 100-char notes.
 */
export function NotebookView({
  cards,
  roomCode,
  gamePlayerId,
  knownCardIds,
}: NotebookViewProps) {
  const {
    activeCategory,
    setActiveCategory,
    groupedCards,
    notesByCardId,
    editingCardId,
    setEditingCardId,
    cycleMark,
    setCustomNote,
    resetNotes,
    saveError,
    maxNoteLength,
  } = useNotebookController(cards, gamePlayerId, knownCardIds, roomCode);

  const [confirmingReset, setConfirmingReset] = useState(false);

  const visibleCards = groupedCards[activeCategory];

  const handleConfirmReset = () => {
    resetNotes();
    setConfirmingReset(false);
  };

  return (
    <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-zinc-100">
            Bloco de Anotações
          </h2>
          <p className="text-[11px] text-zinc-400">
            Clique no status para alternar a dedução
          </p>
        </div>

        {confirmingReset ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleConfirmReset}
              className="cursor-pointer rounded-lg border border-red-600/70 bg-red-600/20 px-2.5 py-1 text-[11px] font-semibold text-red-300 transition hover:bg-red-600/35"
            >
              Confirmar
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1 text-[11px] font-medium text-zinc-400 transition hover:text-zinc-200"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-500"
          >
            Limpar
          </button>
        )}
      </div>

      {saveError && (
        <p className="rounded-lg border border-red-500/40 bg-red-950/50 px-3 py-1.5 text-[11px] text-red-200">
          {saveError}
        </p>
      )}

      {/* Category tabs */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-950 p-1 text-xs">
        {CATEGORY_TABS.map((tab) => {
          const isActive = activeCategory === tab.type;
          const count = groupedCards[tab.type].length;
          return (
            <button
              key={tab.type}
              type="button"
              onClick={() => setActiveCategory(tab.type)}
              className={`cursor-pointer rounded-lg py-1.5 font-semibold transition ${
                isActive
                  ? "bg-amber-400 text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Card rows */}
      <div className="space-y-1.5">
        {visibleCards.map((card) => {
          const note = notesByCardId[card.id];
          const mark = note?.mark ?? NoteMark.Unknown;
          const markStyle = MARK_STYLES[mark];
          const isEditing = editingCardId === card.id;

          return (
            <div
              key={card.id}
              className="rounded-xl border border-zinc-800 bg-zinc-950/90 px-3 py-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  {card.color && (
                    <span
                      className="h-3 w-3 shrink-0 rounded-full border border-white/30"
                      style={{ backgroundColor: card.color }}
                    />
                  )}
                  <span
                    className={`truncate text-xs font-medium ${
                      mark === NoteMark.HasCard
                        ? "text-zinc-500 line-through"
                        : "text-zinc-100"
                    }`}
                  >
                    {card.name}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCardId(isEditing ? null : card.id)
                    }
                    title="Adicionar observação"
                    className={`cursor-pointer rounded-md border px-1.5 py-0.5 text-[11px] transition ${
                      note?.customNote
                        ? "border-amber-500/50 bg-amber-500/15 text-amber-300"
                        : "border-zinc-800 text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    ✎
                  </button>

                  <button
                    type="button"
                    onClick={() => cycleMark(card.id)}
                    className={`cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ${markStyle.className}`}
                  >
                    {markStyle.label}
                  </button>
                </div>
              </div>

              {isEditing ? (
                <input
                  type="text"
                  value={note?.customNote ?? ""}
                  maxLength={maxNoteLength}
                  onChange={(e) => setCustomNote(card.id, e.target.value)}
                  onBlur={() => setEditingCardId(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === "Escape") {
                      setEditingCardId(null);
                    }
                  }}
                  autoFocus
                  placeholder="Observação rápida (máx. 100 chars)..."
                  className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                />
              ) : note?.customNote ? (
                <p className="mt-1 truncate text-[11px] text-amber-200/80">
                  {note.customNote}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
