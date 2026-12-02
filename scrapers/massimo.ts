import * as cheerio from "cheerio";
import type { Screening } from "@/lib/types";
import { MONTHS_IT, inferYear, romeToIso, romeToday } from "@/lib/time";
import { cleanTitle, decodeEntities, parseHourMinute } from "./_text";

/**
 * cinemamassimotorino.it/calendario/ (Museo Nazionale del Cinema): seven `.cm-calendar-day` columns,
 * each with a `.cm-day-title` ("Gio 3 Dic", no year) and one `.cm-movie` per screening:
 * `.cm-movie-orario` "15:45 - Sala Tre", `span.cm-badge-vo` for the original version,
 * `.cm-movie-cat` for the series ("Rassegna Wajda", "Prima visione"). The festival placeholder
 * (`.cm-festival`, no time) is skipped.
 */
export function parse(html: string, pageUrl: string, now: Date): Screening[] {
  const $ = cheerio.load(html);
  const ref = romeToday(now);
  const out: Screening[] = [];
  $(".cm-calendar-day").each((_, dayEl) => {
    const head = $(dayEl).find(".cm-day-title").first().text().trim().match(/(\d{1,2})\s+([a-zà]{3})/i);
    if (!head) return;
    const d = Number(head[1]);
    const m = MONTHS_IT.findIndex((name) => name.startsWith(head[2].toLowerCase())) + 1;
    if (!m) return;
    const y = inferYear(m, d, ref);
    $(dayEl)
      .find(".cm-movie")
      .each((_, el) => {
        const card = $(el);
        const hm = parseHourMinute(card.find(".cm-movie-orario").first().text());
        if (!hm) return;
        const printed = decodeEntities(card.find("a p").first().text()).replace(/\s+/g, " ").trim();
        const { title, vo, special } = cleanTitle(printed);
        if (!title) return;
        const cat = card.find(".cm-movie-cat").first().text().trim();
        out.push({
          cinemaId: "massimo",
          title,
          startsAt: romeToIso(y, m, d, hm.h, hm.min),
          vo: vo || card.find(".cm-badge-vo").length > 0,
          special: special || /anteprima|incontro|evento/i.test(cat),
          url: card.find("a").first().attr("href") || pageUrl,
          poster: card.find("img.cm-movie-cover").attr("src") || undefined,
        });
      });
  });
  return out;
}
