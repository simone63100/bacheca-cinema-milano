import * as cheerio from "cheerio";
import type { Screening } from "@/lib/types";
import { romeToIso } from "@/lib/time";
import { cleanTitle, decodeEntities, parseHourMinute } from "./_text";

/**
 * cinemalacompagnia.it/programma/ (Fondazione Sistema Toscana): a week of tabs. The buttons
 * `li.tab-btn[data-id="#N"]` carry the date ("02/12/2026"), the panels `div.tab#N` hold one
 * `.hour-box` per screening with `.hour`, `.film_titolo`, `.film-credits` ("… - v.o. sott. italiano")
 * and `.film_categoria` (festival or series). Ticket link on ticka.it, else the event page.
 */
export function parse(html: string, pageUrl: string): Screening[] {
  const $ = cheerio.load(html);
  const dateOf = new Map<string, [number, number, number]>();
  $("li.tab-btn").each((_, el) => {
    const id = ($(el).attr("data-id") ?? "").replace(/^#/, "");
    const m = $(el).find(".date").text().match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (id && m) dateOf.set(id, [Number(m[3]), Number(m[2]), Number(m[1])]);
  });
  const out: Screening[] = [];
  $("div.tab").each((_, tab) => {
    const day = dateOf.get($(tab).attr("id") ?? "");
    if (!day) return;
    const [y, m, d] = day;
    $(tab)
      .find(".hour-box")
      .each((_, el) => {
        const box = $(el);
        const hm = parseHourMinute(box.find(".hour").first().text());
        if (!hm) return;
        const printed = decodeEntities(box.find(".film_titolo").first().text()).replace(/\s+/g, " ").trim()
          // "[SALETTA] Corti 2": the small room, not part of the title
          .replace(/^\[[^\]]*\]\s*/, "");
        const { title, vo, special } = cleanTitle(printed);
        if (!title) return;
        const credits = box.find(".film-credits").first().text();
        const category = box.find(".film_categoria").first().text();
        out.push({
          cinemaId: "lacompagnia",
          title,
          startsAt: romeToIso(y, m, d, hm.h, hm.min),
          vo: vo || (/v\.\s?o\.\s?sott|versione originale/i.test(credits) && !/v\.\s?o\.\s?italiano/i.test(credits)),
          special: special || /anteprima|incontro|ospite/i.test(category),
          url: box.find(".biglietti_link a").attr("href") || box.find("a.btn-style").attr("href") || pageUrl,
        });
      });
  });
  return out;
}
