"use client";

import { useMemo, useState } from "react";
import {
  BOARD_PLACES,
  CardType,
  NoteMark,
  type Card,
  type PlayerNote,
} from "@/models";

/**
 * Temporary mock card catalog used until cards are fetched from `GET /cards`.
 * Mirrors the backend seed (backend/src/seeds/cards.seed.ts): 8 suspects,
 * 8 weapons and 11 places (27 cards), with the same ids and slugs.
 */
export const MOCK_CARDS: Card[] = [
  // Suspects
  { id: 1, slug: "medica", name: "Médica", type: CardType.Suspect, color: "#7c3aed" },
  { id: 2, slug: "mordomo", name: "Mordomo", type: CardType.Suspect, color: "#2563eb" },
  { id: 3, slug: "florista", name: "Florista", type: CardType.Suspect, color: "#e5e7eb" },
  { id: 4, slug: "chef-de-cozinha", name: "Chef de Cozinha", type: CardType.Suspect, color: "#f97316" },
  { id: 5, slug: "advogado", name: "Advogado", type: CardType.Suspect, color: "#16a34a" },
  { id: 6, slug: "sargento", name: "Sargento", type: CardType.Suspect, color: "#eab308" },
  { id: 7, slug: "dancarina", name: "Dançarina", type: CardType.Suspect, color: "#dc2626" },
  { id: 8, slug: "coveiro", name: "Coveiro", type: CardType.Suspect, color: "#78350f" },
  // Weapons
  { id: 9, slug: "pe-de-cabra", name: "Pé de Cabra", type: CardType.Weapon, color: null },
  { id: 10, slug: "tesoura", name: "Tesoura", type: CardType.Weapon, color: null },
  { id: 11, slug: "faca", name: "Faca", type: CardType.Weapon, color: null },
  { id: 12, slug: "soco-ingles", name: "Soco Inglês", type: CardType.Weapon, color: null },
  { id: 13, slug: "veneno", name: "Veneno", type: CardType.Weapon, color: null },
  { id: 14, slug: "pa", name: "Pá", type: CardType.Weapon, color: null },
  { id: 15, slug: "espingarda", name: "Espingarda", type: CardType.Weapon, color: null },
  { id: 16, slug: "arma-quimica", name: "Arma Química", type: CardType.Weapon, color: null },
  // City places, Praça Central included (same order as the seed)
  ...BOARD_PLACES.map((place, index) => ({
    id: 17 + index,
    slug: place.id,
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
