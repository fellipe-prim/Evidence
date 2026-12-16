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

/** Cards in the player's own hand start marked as discarded (they are not the crime). */
function buildInitialNotes(
  cards: Card[],
  gamePlayerId: number,
  ownedCardIds: ReadonlySet<number>
): Record<number, PlayerNote> {
  const now = new Date().toISOString();
  const map: Record<number, PlayerNote> = {};
  for (const card of cards) {
    map[card.id] = {
      gamePlayerId,
      cardId: card.id,
      card,
      mark: ownedCardIds.has(card.id) ? NoteMark.HasCard : NoteMark.Unknown,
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
  ownedCardIds: ReadonlySet<number> = new Set()
) {
  const [activeCategory, setActiveCategory] = useState<CardType>(
    CardType.Suspect
  );
  const [notesByCardId, setNotesByCardId] = useState<Record<number, PlayerNote>>(
    () => buildInitialNotes(cards, gamePlayerId, ownedCardIds)
  );
  const [editingCardId, setEditingCardId] = useState<number | null>(null);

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
    setNotesByCardId(buildInitialNotes(cards, gamePlayerId, ownedCardIds));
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
