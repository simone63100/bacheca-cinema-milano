import * as cheerio from "cheerio";
import type { Screening } from "@/lib/types";
import { MONTHS_IT, inferYear, romeToIso, romeToday } from "@/lib/time";
import { fetchText } from "./_http";
import { cleanTitle, decodeEntities, parseHourMinute } from "./_text";

/**
 * Wanted Clan (Wanted Cinema's room at Spazio Tertulliano, members only, Thursday to Sunday).
 * The programme on wantedcinema.eu is an image; the times live on Mailticket. The season page
 * lists one `.artist-event-item` per film (title in `h3`, "di Regista" in `i`, link
 * `/spettacolo/<id>/<slug>`); each film page lists its dates as `.big-date` "gio" / "03 dic" / "19:00",
 * with the year in the item's `data-group="dic-2026"`.
 */
export interface WantedBundle {
  season: string;
  films: Record<string, string>;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function filmLinks(season: string, pageUrl: string): string[] {
  const $ = cheerio.load(season);
  const urls = new Set<string>();
  $("a[href*='/spettacolo/']").each((_, a) => {
    urls.add(new URL($(a).attr("href") ?? "", pageUrl).toString());
  });
  return [...urls];
}

/** One GET for the season page, then one per film (a handful each weekend). */
export async function fetchBundle(pageUrl: string): Promise<WantedBundle> {
  const season = await fetchText(pageUrl);
  const films: Record<string, string> = {};
  for (const u of filmLinks(season, pageUrl)) {
    await sleep(700);
    try {
      films[u] = await fetchText(u);
    } catch {
      // one missing page costs that film, not the whole room
    }
  }
  return { season, films };
}

export function parseBundle(bundle: WantedBundle, now: Date): Screening[] {
  const ref = romeToday(now);
  // directors come from the season page: "di Annemarie Jacir"
  const $s = cheerio.load(bundle.season);
  const directorOf = new Map<string, string>();
  $s(".artist-event-item").each((_, el) => {
    const href = $s(el).find("a[href*='/spettacolo/']").attr("href");
    const dir = $s(el).find(".descrizione_plus i").text().replace(/^\s*di\s+/i, "").trim();
    if (href && dir) directorOf.set(href.split("/")[2], dir);
  });
  // titles from the season page too: a one-off screening's page has no list to read them from
  const titleOf = new Map<string, string>();
  $s(".artist-event-item").each((_, el) => {
    const href = $s(el).find("a[href*='/spettacolo/']").attr("href");
    const h3 = decodeEntities($s(el).find("h3").first().text()).replace(/\s+/g, " ").trim();
    if (href && h3) titleOf.set(href.split("/")[2], h3);
  });
  const out: Screening[] = [];
  for (const [url, html] of Object.entries(bundle.films)) {
    const $ = cheerio.load(html);
    const filmId = new URL(url).pathname.split("/")[2];
    // a film with one date redirects to /evento/<id>: no list, the date is in og:description
    // ("… - sabato 05/12/2026 - 16:00")
    if (!$("#eventi_container .artist-event-item").length) {
      const og = $("meta[property='og:description']").attr("content") ?? "";
      const when = og.match(/(\d{2})\/(\d{2})\/(\d{4})\s*-\s*(\d{1,2})[:.](\d{2})/);
      const printed = titleOf.get(filmId);
      if (when && printed) {
        const { title, vo, special } = cleanTitle(printed);
        out.push({
          cinemaId: "wanted",
          title,
          startsAt: romeToIso(Number(when[3]), Number(when[2]), Number(when[1]), Number(when[4]), Number(when[5])),
          vo,
          special,
          url,
          director: directorOf.get(filmId),
        });
      }
      continue;
    }
    $("#eventi_container .artist-event-item").each((_, el) => {
      const item = $(el);
      const spans = item.find(".big-date span").map((_, s) => $(s).text().trim()).get();
      const day = spans.join(" ").match(/(\d{1,2})\s+([a-z]{3})/i);
      const hm = parseHourMinute(spans.join(" "));
      if (!day || !hm) return;
      const d = Number(day[1]);
      const m = MONTHS_IT.findIndex((name) => name.startsWith(day[2].toLowerCase())) + 1;
      if (!m) return;
      const groupYear = (item.attr("data-group") ?? "").match(/(\d{4})$/);
      const y = groupYear ? Number(groupYear[1]) : inferYear(m, d, ref);
      const { title, vo, special } = cleanTitle(decodeEntities(item.find("h3").first().text()).replace(/\s+/g, " ").trim());
      if (!title) return;
      out.push({
        cinemaId: "wanted",
        title,
        startsAt: romeToIso(y, m, d, hm.h, hm.min),
        vo,
        special,
        url,
        director: directorOf.get(new URL(url).pathname.split("/")[2]),
      });
    });
  }
  return out;
}
