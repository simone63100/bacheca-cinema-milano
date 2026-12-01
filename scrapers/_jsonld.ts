import * as cheerio from "cheerio";
import type { CinemaId, Screening } from "@/lib/types";
import { zonedToIso } from "@/lib/time";
import { cleanTitle, decodeEntities } from "./_text";

interface LdEvent {
  "@type"?: string | string[];
  name?: string;
  startDate?: string;
  url?: string;
  image?: string | { url?: string };
  offers?: { url?: string } | { url?: string }[];
}

const isEvent = (e: LdEvent) => [e["@type"]].flat().some((t) => t === "Event" || t === "ScreeningEvent");

/** Every schema.org Event in the page's JSON-LD blocks, @graph included. Broken blocks are skipped. */
export function ldEvents(html: string): LdEvent[] {
  const $ = cheerio.load(html);
  const out: LdEvent[] = [];
  $('script[type="application/ld+json"]').each((_, s) => {
    let data: unknown;
    try {
      data = JSON.parse($(s).text());
    } catch {
      return;
    }
    const walk = (v: unknown) => {
      if (Array.isArray(v)) return v.forEach(walk);
      if (!v || typeof v !== "object") return;
      const o = v as LdEvent & { "@graph"?: unknown };
      if (o["@graph"]) walk(o["@graph"]);
      if (isEvent(o)) out.push(o);
    };
    walk(data);
  });
  return out;
}

/**
 * startDate → UTC ISO. With an offset or Z it is an instant; without one ("2026-12-03T13:15:00",
 * as liveticket prints it) it is wall-clock time in the cinema's zone.
 */
export function ldStartToIso(start: string, tz: string): string | null {
  const m = start.trim().match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/);
  if (!m) return null;
  if (m[6]) {
    const t = new Date(start);
    return Number.isNaN(t.getTime()) ? null : t.toISOString();
  }
  const [y, mo, d, h, mi] = m.slice(1, 6).map(Number);
  return zonedToIso(tz, y, mo, d, h, mi);
}

/**
 * One screening per JSON-LD Event. `cleanName` takes the site's own decorations off the name
 * before the shared cleanTitle (Troisi appends " - 03/12/2026 13:15").
 */
export function parseJsonLdEvents(
  html: string,
  cinemaId: CinemaId,
  tz: string,
  fallbackUrl: string,
  cleanName: (name: string) => { name: string; vo?: boolean; special?: boolean } = (name) => ({ name }),
): Screening[] {
  const out: Screening[] = [];
  for (const e of ldEvents(html)) {
    if (!e.name || !e.startDate) continue;
    const startsAt = ldStartToIso(e.startDate, tz);
    if (!startsAt) continue;
    const pre = cleanName(decodeEntities(e.name));
    const { title, vo, special } = cleanTitle(pre.name);
    const offer = [e.offers].flat().find((o) => o?.url)?.url;
    const poster = typeof e.image === "string" ? e.image : e.image?.url;
    out.push({ cinemaId, title, startsAt, vo: vo || !!pre.vo, special: special || !!pre.special, url: offer || e.url || fallbackUrl, poster });
  }
  return out;
}
