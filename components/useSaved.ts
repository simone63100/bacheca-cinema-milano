"use client";
import { useSyncExternalStore } from "react";
import { upcoming, type SavedItem } from "@/lib/saved";

/** One store for the whole page: rows, film sheet, "Per sala" and the panel all see the same list. */
const KEY = "bijoux.bag.v1";
const EMPTY: SavedItem[] = [];
let items: SavedItem[] = EMPTY;
let loaded = false;
/** Last screening saved, for the "… salvato" note with "Annulla". */
let last: SavedItem | null = null;
const subs = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]") as SavedItem[];
    items = Array.isArray(raw) ? upcoming(raw, new Date()) : EMPTY;
  } catch {
    items = EMPTY; // private mode or a broken value: start empty
  }
}

function commit(next: SavedItem[], added: SavedItem | null) {
  items = next;
  last = added;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // private mode: the list lasts for this visit only
  }
  subs.forEach((f) => f());
}

function subscribe(f: () => void) {
  subs.add(f);
  // another tab changed the list
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    load();
    f();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    subs.delete(f);
    window.removeEventListener("storage", onStorage);
  };
}

const snapshot = () => {
  load();
  return items;
};

export const savedStore = {
  has: (id: string) => items.some((x) => x.id === id),
  /** Adds or removes; returns true when it was added. */
  toggle(it: SavedItem): boolean {
    load();
    if (items.some((x) => x.id === it.id)) {
      commit(items.filter((x) => x.id !== it.id), null);
      return false;
    }
    commit([...items, it], it);
    return true;
  },
  remove(id: string) {
    load();
    commit(items.filter((x) => x.id !== id), null);
  },
  clear() {
    commit(EMPTY, null);
  },
  dismissNote() {
    last = null;
    subs.forEach((f) => f());
  },
};

export function useSaved() {
  const list = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const note = useSyncExternalStore(subscribe, () => last, () => null);
  return { items: list, note, ids: new Set(list.map((x) => x.id)) };
}
