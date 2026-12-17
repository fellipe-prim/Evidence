"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { notesApi } from "@/lib/api";
import {
  CardType,
  NoteMark,
  type Card,
  type PlayerNote,
  type SavedNote,
} from "@/models";

const MARK_ORDER: readonly NoteMark[] = [
  NoteMark.Unknown,
  NoteMark.HasCard,
  NoteMark.Suspect,
];

const MAX_NOTE_LENGTH = 100;
const NOTE_SAVE_DELAY_MS = 600;
const SAVE_ERROR = "Não foi possível salvar suas anotações.";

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

function mergeSavedNotes(
  current: Record<number, PlayerNote>,
  saved: readonly SavedNote[]
): Record<number, PlayerNote> {
  const next = { ...current };
  for (const note of saved) {
    const base = next[note.cardId];
    if (!base) continue;
    const keepsKnownMark = note.mark === NoteMark.Unknown && base.mark === NoteMark.HasCard;
    next[note.cardId] = {
      ...base,
      mark: keepsKnownMark ? NoteMark.HasCard : note.mark,
      customNote: note.customNote,
      updatedAt: note.updatedAt,
    };
  }
  return next;
}

/**
 * React controller managing private deduction notes (`player_notes`).
 * Designed to work dynamically with any card list returned by the backend.
 */
export function useNotebookController(
  cards: Card[],
  gamePlayerId: number,
  knownCardIds: ReadonlySet<number>,
  roomCode: string
) {
  const [activeCategory, setActiveCategory] = useState<CardType>(
    CardType.Suspect
  );
  const [notesByCardId, setNotesByCardId] = useState<Record<number, PlayerNote>>(
    () => buildInitialNotes(cards, gamePlayerId, knownCardIds)
  );
  const [editingCardId, setEditingCardId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const pendingSaves = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    let cancelled = false;
    notesApi.list(roomCode).then(
      (saved) => {
        if (!cancelled) setNotesByCardId((current) => mergeSavedNotes(current, saved));
      },
      () => undefined
    );
    return () => {
      cancelled = true;
    };
  }, [roomCode]);

  useEffect(() => {
    const timers = pendingSaves.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const persist = (note: PlayerNote, delayMs = 0) => {
    clearTimeout(pendingSaves.current.get(note.cardId));
    pendingSaves.current.set(
      note.cardId,
      setTimeout(() => {
        pendingSaves.current.delete(note.cardId);
        notesApi
          .save(roomCode, note.cardId, { mark: note.mark, customNote: note.customNote })
          .then(() => setSaveError(null), () => setSaveError(SAVE_ERROR));
      }, delayMs)
    );
  };

  const updateNote = (cardId: number, changes: Partial<PlayerNote>, delayMs = 0) => {
    const current = notesByCardId[cardId];
    if (!current) return;
    const next = { ...current, ...changes, updatedAt: new Date().toISOString() };
    setNotesByCardId((prev) => ({ ...prev, [cardId]: next }));
    persist(next, delayMs);
  };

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
    const current = notesByCardId[cardId];
    if (!current) return;
    const nextIndex = (MARK_ORDER.indexOf(current.mark) + 1) % MARK_ORDER.length;
    updateNote(cardId, { mark: MARK_ORDER[nextIndex] });
  };

  const setCustomNote = (cardId: number, value: string) => {
    const trimmed = value.slice(0, MAX_NOTE_LENGTH);
    updateNote(cardId, { customNote: trimmed.length > 0 ? trimmed : null }, NOTE_SAVE_DELAY_MS);
  };

  const resetNotes = () => {
    pendingSaves.current.forEach(clearTimeout);
    pendingSaves.current.clear();
    setNotesByCardId(buildInitialNotes(cards, gamePlayerId, knownCardIds));
    setEditingCardId(null);
    notesApi.clear(roomCode).then(() => setSaveError(null), () => setSaveError(SAVE_ERROR));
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
    saveError,
    maxNoteLength: MAX_NOTE_LENGTH,
  };
}
