/**
 * Saved screenings (spec "Confetteria", Modifica 3; the word "sacchetto" never shows in the app).
 * Pure part: the item, its stable id, overlaps and the .ics file. Storage lives in components/useSaved.ts.
 */

export interface SavedItem {
  /** filmId|cinemaId|start: the screenings table has no single id, its key is these three. */
  id: string;
  filmId: number;
  title: string;
  /** ISO instant */
  start: string;
  durationMin: number | null;
  cinemaId: string;
  cinema: string;
  tickets: string | null;
}

export const savedId = (filmId: number, cinemaId: string, start: string) => `${filmId}|${cinemaId}|${start}`;

/** When the length is unknown we assume two hours, as the single "Calendario" link already does. */
export const DEFAULT_MIN = 120;
export const endOf = (it: Pick<SavedItem, "start" | "durationMin">) => new Date(new Date(it.start).getTime() + (it.durationMin ?? DEFAULT_MIN) * 60_000);

/** Pairs that overlap: the first one ends after the second one starts. */
export function overlaps(items: SavedItem[]): Map<string, string[]> {
  const sorted = [...items].sort((a, b) => a.start.localeCompare(b.start));
  const out = new Map<string, string[]>();
  for (let i = 0; i < sorted.length; i++)
    for (let j = i + 1; j < sorted.length; j++) {
      const a = sorted[i], b = sorted[j];
      if (new Date(b.start) >= endOf(a)) break;
      out.set(a.id, [...(out.get(a.id) ?? []), b.title]);
      out.set(b.id, [...(out.get(b.id) ?? []), a.title]);
    }
  return out;
}

/** Drops what has already started: a saved list is a plan, not a diary. */
export const upcoming = (items: SavedItem[], now: Date) => items.filter((it) => new Date(it.start) > now);

// ---- .ics (RFC 5545). Times in UTC: correct in every calendar without shipping a VTIMEZONE block.
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Lines longer than 75 octets are folded with CRLF + space (the spec counts octets, not characters). */
function fold(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let cur = "";
  for (const ch of line) {
    if (enc.encode(cur + ch).length > (parts.length ? 74 : 75)) {
      parts.push(cur);
      cur = "";
    }
    cur += ch;
  }
  parts.push(cur);
  return parts.join("\r\n ");
}

export function buildIcs(items: SavedItem[], site: string, now = new Date()): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Bijoux//bijouxfilms.com//IT", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const it of [...items].sort((a, b) => a.start.localeCompare(b.start))) {
    const uid = `${it.id.replace(/[^A-Za-z0-9-]/g, "-")}@bijouxfilms.com`; // same id → same UID: importing twice makes no duplicates
    const desc = [it.tickets ? `Biglietti: ${it.tickets}` : null, `Bijoux: ${site}/?film=${it.filmId}`].filter(Boolean).join("\n");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(new Date(it.start))}`,
      `DTEND:${stamp(endOf(it))}`,
      `SUMMARY:${esc(it.title)}`,
      `LOCATION:${esc(it.cinema)}`,
      `DESCRIPTION:${esc(desc)}`,
      ...(it.tickets ? [`URL:${it.tickets}`] : []),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(it.title)}`,
      "TRIGGER:-PT60M",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
