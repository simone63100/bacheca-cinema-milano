import * as cheerio from "cheerio";
import type { Screening } from "@/lib/types";
import { romeToIso } from "@/lib/time";
import { cleanTitle, decodeEntities, parseHourMinute } from "./_text";

/**
 * cinemafarnese.it home: "Oggi in Sala" holds the whole week, one `div.movie.<YYYY-MM-DD>` per film
 * and day, times in `.movie_orari` as "17:15 ita" / "19:15 vos ita".
 */
export function parse(html: string, pageUrl: string): Screening[] {
  const $ = cheerio.load(html);
  const out: Screening[] = [];
  $("#movies_per_day .movie").each((_, el) => {
    const card = $(el);
    const day = (card.attr("class") ?? "").match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
    if (!day) return;
    const [y, m, d] = day.slice(1).map(Number);
    // "WILD HORSE NINE – dal 5 novembre", "IL CORSETTO – ANTEPRIMA 6 DICEMBRE": the tail is a run note
    const printed = decodeEntities(card.find(".titolo_movie").first().text()).replace(/\s+/g, " ").trim();
    const [head, ...rest] = printed.split(/\s+[–-]\s+/);
    const tail = rest.join(" ");
    const { title, vo: voTitle, special } = cleanTitle(tail && /\b(dal|anteprima|\d{1,2}\b)/i.test(tail) ? head : printed);
    if (!title) return;
    const isPreview = /anteprima/i.test(tail);
    const link = card.find("a.scopri").attr("href") || pageUrl;
    card.find(".movie_orari").each((_, o) => {
      const text = $(o).text().trim();
      const hm = parseHourMinute(text);
      if (!hm) return;
      out.push({
        cinemaId: "farnese",
        title,
        startsAt: romeToIso(y, m, d, hm.h, hm.min),
        vo: voTitle || /\bvos?\b|v\.o\./i.test(text),
        special: special || isPreview,
        url: link,
        poster: card.find("img").first().attr("src") || undefined,
      });
    });
  });
  return out;
}
