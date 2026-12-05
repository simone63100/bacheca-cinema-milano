import * as cheerio from "cheerio";
import type { CinemaId, Screening } from "@/lib/types";
import { MONTHS_IT, inferYear, romeToIso, romeToday } from "@/lib/time";
import { cleanTitle, decodeEntities, parseHourMinute } from "./_text";

/**
 * cinemafiume.it (Verona): one page per room of the circuit (`/cinema/cinema-fiume/`, `-kappadue/`,
 * `-diamante/`, `-pindemonte/`), WordPress + JetEngine. Each film is a `.jet-listing-grid__item` whose
 * dynamic fields read, in order: run dates, festival note, TITLE, genre ("drammatico | thriller"),
 * "Regia : …", cast, …, then a "Programmazione:" heading followed by pairs of fields
 * "sabato 5 Dicembre" / "15:30 | 18:15 | 20:45*" (no year). A time with `*` is the original version
 * with subtitles ("Nota orario con (*)"). "orari da definire" has no time and is skipped.
 */
const DAY = /^(?:lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica)\s+(\d{1,2})\s+([a-zà-ù]+)$/i;
const GENRE = /^[a-zà-ù' ]+(?:\s*\|\s*[a-zà-ù' ]+)*$/;

export function parse(html: string, cinemaId: CinemaId, pageUrl: string, now: Date): Screening[] {
  const $ = cheerio.load(html);
  const ref = romeToday(now);
  const out: Screening[] = [];
  $(".jet-listing-grid__item").each((_, item) => {
    const fields = $(item)
      .find(".jet-listing-dynamic-field__content, .elementor-heading-title")
      .map((_, f) => decodeEntities($(f).text()).replace(/\s+/g, " ").trim())
      .get();
    const regia = fields.findIndex((f) => /^Regia\s*:/i.test(f));
    const prog = fields.findIndex((f) => /^Programmazione\s*:?$/i.test(f));
    if (regia < 1 || prog < 0) return;
    // the title is the field before "Regia", skipping the genre line
    let t = regia - 1;
    while (t > 0 && GENRE.test(fields[t])) t--;
    // "STORIE PARALLELE (Parallel tales)": the original title in brackets is not part of the Italian one
    const printed = fields[t].replace(/\s*\([^)]*\)\s*$/, "").trim() || fields[t];
    const { title, vo, special } = cleanTitle(printed);
    if (!title) return;
    const director = fields[regia].replace(/^Regia\s*:\s*/i, "").trim() || undefined;
    const voNote = fields.some((f) => /versione originale/i.test(f));
    const event = fields.some((f) => /^anteprima$/i.test(f));
    for (let i = prog + 1; i + 1 < fields.length; i += 2) {
      const day = fields[i].match(DAY);
      if (!day) break; // "MERCOLEDI INGRESSO RIDOTTO", the plot: the schedule is over
      const d = Number(day[1]);
      const m = MONTHS_IT.findIndex((name) => name.startsWith(day[2].toLowerCase().slice(0, 3))) + 1;
      if (!m) continue;
      const y = inferYear(m, d, ref);
      for (const tok of fields[i + 1].split("|")) {
        const hm = parseHourMinute(tok);
        if (!hm) continue; // "orari da definire"
        out.push({
          cinemaId,
          title,
          startsAt: romeToIso(y, m, d, hm.h, hm.min),
          vo: vo || (voNote && tok.includes("*")),
          special: special || event,
          url: pageUrl,
          director,
        });
      }
    }
  });
  return out;
}
