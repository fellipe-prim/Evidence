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

const MARK_STYLES: Record<NoteMark, { label: string; className: string }> = {
  [NoteMark.Unknown]: {
    label: "?",
    className: "border-stone-400/70 bg-stone-200/70 text-stone-600",
  },
  [NoteMark.HasCard]: {
    label: "✓ Descartada",
    className: "border-emerald-700/50 bg-emerald-100 text-emerald-900",
  },
  [NoteMark.Suspect]: {
    label: "! Suspeita",
    className: "border-red-700/50 bg-red-100 text-red-900",
  },
};

/**
 * Detective paper notebook view mirroring `player_notes` with status cycling
 * and optional 100-character custom notes.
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
    <section className="paper-lines space-y-3 rounded-xl border-2 border-[#b59d74] bg-[#f2ead7] p-4 text-[#1f1a16] shadow-xl">
      <div className="flex items-center justify-between gap-2 border-b border-stone-400/50 pb-2">
        <div>
          <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-red-900">
            Bloco de Anotações
          </h2>
          <p className="text-[11px] text-stone-600">
            Clique no status para alternar a dedução
          </p>
        </div>

        {confirmingReset ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleConfirmReset}
              className="cursor-pointer rounded-md border border-red-700/60 bg-red-700 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-red-800"
            >
              Confirmar
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="cursor-pointer rounded-md border border-stone-400 bg-stone-200/80 px-2 py-1 text-[11px] font-medium text-stone-700 transition hover:bg-stone-300"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="cursor-pointer rounded-md border border-stone-400/80 bg-stone-200/60 px-2.5 py-1 text-[11px] font-semibold text-stone-700 transition hover:bg-stone-300/80"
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
      <div className="grid grid-cols-3 gap-1 rounded-lg border border-stone-400/50 bg-[#e6dcc4] p-1 text-xs">
        {CATEGORY_TABS.map((tab) => {
          const isActive = activeCategory === tab.type;
          const count = groupedCards[tab.type].length;
          return (
            <button
              key={tab.type}
              type="button"
              onClick={() => setActiveCategory(tab.type)}
              className={`cursor-pointer rounded-md py-1.5 font-semibold transition ${
                isActive
                  ? "bg-[#1f1a16] text-[#f2ead7] shadow-xs"
                  : "text-stone-700 hover:text-stone-950"
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Card rows */}
      <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
        {visibleCards.map((card) => {
          const note = notesByCardId[card.id];
          const mark = note?.mark ?? NoteMark.Unknown;
          const markStyle = MARK_STYLES[mark];
          const isEditing = editingCardId === card.id;

          return (
            <div
              key={card.id}
              className="rounded-lg border border-stone-400/45 bg-[#faf4e6]/80 px-3 py-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  {card.color && (
                    <span
                      className="h-3 w-3 shrink-0 rounded-full border border-stone-700/40"
                      style={{ backgroundColor: card.color }}
                    />
                  )}
                  <span
                    className={`truncate font-serif text-xs font-bold ${
                      mark === NoteMark.HasCard
                        ? "text-stone-500 line-through"
                        : "text-stone-900"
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
                    className={`cursor-pointer rounded border px-1.5 py-0.5 text-[11px] transition ${
                      note?.customNote
                        ? "border-amber-700/60 bg-amber-200/80 text-amber-950"
                        : "border-stone-400/60 text-stone-500 hover:text-stone-900"
                    }`}
                  >
                    ✎
                  </button>

                  <button
                    type="button"
                    onClick={() => cycleMark(card.id)}
                    className={`cursor-pointer rounded border px-2 py-0.5 text-[11px] font-semibold transition ${markStyle.className}`}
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
                  className="mt-2 w-full rounded-md border border-stone-500 bg-white px-2.5 py-1 text-xs text-stone-900 placeholder:text-stone-400 focus:border-red-800 focus:outline-none"
                />
              ) : note?.customNote ? (
                <p className="mt-1 truncate text-[11px] font-medium text-stone-700">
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
