/**
 * "Stasera" as a shop window (spec "Confetteria", Modifica 1): one row per screening, by start time.
 * Today = what has not started yet, plus what started less than 15 minutes ago (you can still slip in).
 * After the last screening of the day the window shows tomorrow. Between 00:00 and 05:00 "today" is the
 * day that has just begun, as everywhere else on the site.
 */
import type { BoardFilm, BoardScreening } from "./board";
import { clock } from "./view";

export interface Slot {
  f: BoardFilm;
  s: BoardScreening;
  km: number;
  watch: boolean;
}

export type Band = "mattina" | "pomeriggio" | "sera" | "tardi";
export const BAND_LABEL: Record<Band, string> = { mattina: "Mattina", pomeriggio: "Pomeriggio", sera: "Sera", tardi: "Tardi" };

export type Filter = "tutti" | "watchlist" | "vo" | "restaurati" | "vicini";
export const FILTERS: [Filter, string][] = [
  ["tutti", "Tutti"],
  ["watchlist", "Watchlist"],
  ["vo", "VO"],
  ["restaurati", "Restaurati"],
  ["vicini", "Entro 2 km"],
];
export const isFilter = (v: string | null): v is Filter => FILTERS.some(([k]) => k === v);

const GRACE_MS = 15 * 60_000;

export function band(hhmm: string): Band {
  const h = Number(hhmm.slice(0, 2));
  return h < 12 ? "mattina" : h < 18 ? "pomeriggio" : h < 22 ? "sera" : "tardi";
}

export function vetrina(
  films: BoardFilm[],
  kmOf: (cinemaId: string) => number | undefined,
  now: Date,
  tz: string,
  inWatch: (f: BoardFilm) => boolean,
): { day: string; tomorrow: boolean; slots: Slot[] } {
  const k = clock(tz);
  const pick = (day: string, from: number) => {
    const out: Slot[] = [];
    for (const f of films)
      for (const s of f.screenings) {
        const km = kmOf(s.cinemaId);
        const t = new Date(s.startsAt).getTime();
        if (km == null || k.dayKey(s.startsAt) !== day || t < from) continue;
        out.push({ f, s, km, watch: inWatch(f) });
      }
    // by time; at the same time the watchlist first, then the nearest
    return out.sort((a, b) => a.s.startsAt.localeCompare(b.s.startsAt) || Number(b.watch) - Number(a.watch) || a.km - b.km);
  };
  const today = k.dayKey(now);
  const slots = pick(today, now.getTime() - GRACE_MS);
  if (slots.length) return { day: today, tomorrow: false, slots };
  const next = k.dayKey(new Date(now.getTime() + 86_400_000));
  return { day: next, tomorrow: true, slots: pick(next, 0) };
}

export function applyFilter(slots: Slot[], f: Filter): Slot[] {
  switch (f) {
    case "watchlist":
      return slots.filter((x) => x.watch);
    case "vo":
      return slots.filter((x) => x.s.vo);
    case "restaurati":
      return slots.filter((x) => x.f.tags.includes("restauro"));
    case "vicini":
      return slots.filter((x) => x.km <= 2);
    default:
      return slots;
  }
}
