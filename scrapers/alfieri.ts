import * as cheerio from "cheerio";
import type { Screening } from "@/lib/types";
import { romeToIso } from "@/lib/time";
import { cleanTitle, decodeEntities } from "./_text";

/**
 * spazioalfieri.it home slider: one slide per day, the whole day in one line —
 * "Club kid 15.00 (ita) – 19.00 (vos); La gabbianella e il gatto, 17.15 (ita)" — and the date
 * in `.sliderDate` as MM.DD.YYYY (American order: "12.01.2026" is 1 December).
 */
export function parse(html: string, pageUrl: string): Screening[] {
  const $ = cheerio.load(html);
  const out: Screening[] = [];
  $(".sliderInfo").each((_, el) => {
    const date = $(el).find(".sliderDate").text().trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    if (!date) return;
    const [m, d, y] = [Number(date[1]), Number(date[2]), Number(date[3])];
    const a = $(el).find("a.sliderTitle").first();
    const line = decodeEntities(a.text()).replace(/\s+/g, " ").trim();
    for (const part of line.split(";")) {
      const first = part.search(/\b\d{1,2}[.:]\d{2}\b/);
      if (first < 0) continue;
      // the title may itself carry a series label: "“Lavorare Stanca” – Sorry We Missed You,"
      const rawTitle = part.slice(0, first).trim().replace(/[,\s]+$/, "").replace(/^[“"][^”"]+[”"]\s*[–-]\s*/, "");
      const { title, vo: voTitle, special } = cleanTitle(rawTitle);
      if (!title) continue;
      for (const t of part.slice(first).matchAll(/\b(\d{1,2})[.:](\d{2})\b\s*(?:\(([^)]*)\))?/g)) {
        out.push({
          cinemaId: "alfieri",
          title,
          startsAt: romeToIso(y, m, d, Number(t[1]), Number(t[2])),
          vo: voTitle || /\bvos?\b|v\.o\./i.test(t[3] ?? ""),
          special,
          url: a.attr("href") || pageUrl,
        });
      }
    }
  });
  return out;
}
