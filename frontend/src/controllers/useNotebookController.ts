"use client";

import { useMemo, useState } from "react";
import {
  BOARD_PLACES,
  CardType,
  NoteMark,
  type Card,
  type PlayerNote,
} from "@/models";

/** Temporary mock card catalog used until cards are fetched from `GET /cards`. */
export const MOCK_CARDS: Card[] = [
  // Suspects
  { id: 1, name: "Srta. Rosa", type: CardType.Suspect, color: "#dc2626" },
  { id: 2, name: "Coronel Mostarda", type: CardType.Suspect, color: "#d97706" },
  { id: 3, name: "Dona Branca", type: CardType.Suspect, color: "#e4e4e7" },
  { id: 4, name: "Sr. Marinho", type: CardType.Suspect, color: "#16a34a" },
  { id: 5, name: "Dona Violeta", type: CardType.Suspect, color: "#2563eb" },
  { id: 6, name: "Professor Black", type: CardType.Suspect, color: "#9333ea" },
  // Weapons
  { id: 7, name: "Castiçal", type: CardType.Weapon, color: null },
  { id: 8, name: "Punhal", type: CardType.Weapon, color: null },
  { id: 9, name: "Cano de Chumbo", type: CardType.Weapon, color: null },
  { id: 10, name: "Revólver", type: CardType.Weapon, color: null },
  { id: 11, name: "Corda", type: CardType.Weapon, color: null },
  { id: 12, name: "Chave Inglesa", type: CardType.Weapon, color: null },
  // City places (excluding Praça Central)
  ...BOARD_PLACES.filter((place) => !place.isPlaza).map((place, index) => ({
    id: 13 + index,
    name: place.name,
    type: CardType.Place,
    color: null,
  })),
];

const MARK_ORDER: readonly NoteMark[] = [
  NoteMark.Unknown,
  NoteMark.HasCard,
  NoteMark.Suspect,
];

const MAX_NOTE_LENGTH = 100;

function buildInitialNotes(
  cards: Card[],
  gamePlayerId: number
): Record<number, PlayerNote> {
  const now = new Date().toISOString();
  const map: Record<number, PlayerNote> = {};
  for (const card of cards) {
    map[card.id] = {
      gamePlayerId,
      cardId: card.id,
      card,
      mark: NoteMark.Unknown,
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
  cards: Card[] = MOCK_CARDS,
  gamePlayerId = 1
) {
  const [activeCategory, setActiveCategory] = useState<CardType>(
    CardType.Suspect
  );
  const [notesByCardId, setNotesByCardId] = useState<Record<number, PlayerNote>>(
    () => buildInitialNotes(cards, gamePlayerId)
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
    setNotesByCardId(buildInitialNotes(cards, gamePlayerId));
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
