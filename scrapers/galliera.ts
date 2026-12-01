import * as cheerio from "cheerio";
import type { Screening } from "@/lib/types";
import { MONTHS_IT, inferYear, romeToIso } from "@/lib/time";
import { cleanTitle, decodeEntities, smartCase } from "./_text";

const MONTH = MONTHS_IT.join("|");
const TOKENS = new RegExp(
  [
    `●\\s*[a-zà-ù]+\\s+(\\d{1,2})°?\\s+(${MONTH})`, // day header: "● martedì 1° dicembre"
    `ore\\s*(\\d{1,2})[:.](\\d{2})`, // time: "ore 21:00", "ore 21.00"
    `⟦([^|⟧]+)\\|([^⟧]*)⟧`, // film link, marked below
  ].join("|"),
  "gi",
);

/**
 * cinemateatrogalliera.it: one WordPress post "LA PROGRAMMAZIONE" with a hand-written agenda.
 * "● martedì 1° dicembre / ore 21:00 <a>L'ESSERE AMATO</a> V.O.S.* di …". The markup nests spans at
 * random, so the post is flattened to text with the film links kept as markers and read in order.
 * The year comes from the post's own date (the agenda straddles New Year in late December).
 */
export function parse(html: string, pageUrl: string, now: Date): Screening[] {
  const $ = cheerio.load(html);
  const post = $(".entry-content").first();
  if (!post.length) return [];
  const posted = $(".entry-date").first().text().trim().match(new RegExp(`(\\d{1,2})\\s+(${MONTH})\\s+(\\d{4})`, "i"));
  const ref = posted
    ? { y: Number(posted[3]), m: MONTHS_IT.indexOf(posted[2].toLowerCase()) + 1, d: Number(posted[1]) }
    : { y: now.getUTCFullYear(), m: now.getUTCMonth() + 1, d: now.getUTCDate() };

  post.find("a").each((_, a) => {
    const t = $(a).text().replace(/[|⟦⟧]/g, " ").trim();
    $(a).replaceWith(t ? `⟦${t}|${$(a).attr("href") ?? ""}⟧` : "");
  });
  post.find("br, p").each((_, el) => {
    $(el).before("\n");
  });
  const text = decodeEntities(post.text()).replace(/[ \t ]+/g, " ");

  const out: Screening[] = [];
  let day: { y: number; m: number; d: number } | null = null;
  let time: { h: number; min: number } | null = null;
  const matches = [...text.matchAll(TOKENS)];
  matches.forEach((m, i) => {
    if (m[1]) {
      const mo = MONTHS_IT.indexOf(m[2].toLowerCase()) + 1;
      const d = Number(m[1]);
      day = { y: inferYear(mo, d, ref), m: mo, d };
      time = null;
    } else if (m[3]) {
      const h = Number(m[3]);
      const min = Number(m[4]);
      time = h <= 23 && min <= 59 ? { h, min } : null;
    } else if (m[5] && day && time) {
      // what follows the link up to the next token: "V.O.S.*", "di Regista", "ANTEPRIMA", "ospiti in sala"
      const after = text.slice(m.index! + m[0].length, matches[i + 1]?.index ?? text.length);
      const { title, special } = cleanTitle(smartCase(m[5].trim()));
      if (!title) return;
      const d: { y: number; m: number; d: number } = day;
      const t: { h: number; min: number } = time;
      out.push({
        cinemaId: "galliera",
        title,
        startsAt: romeToIso(d.y, d.m, d.d, t.h, t.min),
        vo: /\bv\.?\s?o\.?\s?s?\.?\b|sottotitol/i.test(after),
        special: special || /anteprima|ospit|regista in sala|incontro/i.test(after),
        url: m[6] || pageUrl,
      });
      time = null; // one film per time
    }
  });
  return out;
}
