"use client";

import { useMemo, useState } from "react";
import {
  CardType,
  NoteMark,
  type Card,
  type PlayerNote,
} from "@/models";

const MARK_ORDER: readonly NoteMark[] = [
  NoteMark.Unknown,
  NoteMark.HasCard,
  NoteMark.Suspect,
];

const MAX_NOTE_LENGTH = 100;

/** Known cards (own hand and cards shown by others) start marked as discarded. */
function buildInitialNotes(
  cards: Card[],
  gamePlayerId: number,
  knownCardIds: ReadonlySet<number>
): Record<number, PlayerNote> {
  const now = new Date().toISOString();
  const map: Record<number, PlayerNote> = {};
  for (const card of cards) {
    map[card.id] = {
      gamePlayerId,
      cardId: card.id,
      card,
      mark: knownCardIds.has(card.id) ? NoteMark.HasCard : NoteMark.Unknown,
      customNote: null,
      updatedAt: now,
    };
  }
  return map;
}

/**
 * React controller managing private deduction notes (`player_notes`).
 * Designed to work dynamically with any card list returned by the backend.
 */
export function useNotebookController(
  cards: Card[],
  gamePlayerId: number,
  knownCardIds: ReadonlySet<number>
) {
  const [activeCategory, setActiveCategory] = useState<CardType>(
    CardType.Suspect
  );
  const [notesByCardId, setNotesByCardId] = useState<Record<number, PlayerNote>>(
    () => buildInitialNotes(cards, gamePlayerId, knownCardIds)
  );
  const [editingCardId, setEditingCardId] = useState<number | null>(null);

  const [appliedKnownIds, setAppliedKnownIds] = useState(knownCardIds);
  if (knownCardIds !== appliedKnownIds) {
    setAppliedKnownIds(knownCardIds);
    const discovered = [...knownCardIds].filter((id) => !appliedKnownIds.has(id));
    if (discovered.length > 0) {
      setNotesByCardId((prev) => {
        const next = { ...prev };
        const now = new Date().toISOString();
        for (const id of discovered) {
          const note = next[id];
          if (note && note.mark === NoteMark.Unknown) {
            next[id] = { ...note, mark: NoteMark.HasCard, updatedAt: now };
          }
        }
        return next;
      });
    }
  }

  const groupedCards = useMemo(
    () => ({
      [CardType.Suspect]: cards.filter((c) => c.type === CardType.Suspect),
      [CardType.Weapon]: cards.filter((c) => c.type === CardType.Weapon),
      [CardType.Place]: cards.filter((c) => c.type === CardType.Place),
    }),
    [cards]
  );

  const cycleMark = (cardId: number) => {
    setNotesByCardId((prev) => {
      const current = prev[cardId];
      if (!current) return prev;
      const nextIndex =
        (MARK_ORDER.indexOf(current.mark) + 1) % MARK_ORDER.length;
      return {
        ...prev,
        [cardId]: {
          ...current,
          mark: MARK_ORDER[nextIndex],
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const setCustomNote = (cardId: number, value: string) => {
    const trimmed = value.slice(0, MAX_NOTE_LENGTH);
    setNotesByCardId((prev) => {
      const current = prev[cardId];
      if (!current) return prev;
      return {
        ...prev,
        [cardId]: {
          ...current,
          customNote: trimmed.length > 0 ? trimmed : null,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const resetNotes = () => {
    setNotesByCardId(buildInitialNotes(cards, gamePlayerId, knownCardIds));
    setEditingCardId(null);
  };

  return {
    activeCategory,
    setActiveCategory,
    groupedCards,
    notesByCardId,
    editingCardId,
    setEditingCardId,
    cycleMark,
    setCustomNote,
    resetNotes,
    maxNoteLength: MAX_NOTE_LENGTH,
  };
}
