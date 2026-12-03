/**
 * pnpm godard:refs [refs/godard-programma-<mese>.md] — rebuilds scrapers/__data__/godard.json from the
 * transcribed table (| gio 3 dic | 18:30 | Titolo | Sezione | Note |). The Godard's programme is an image
 * behind Cloudflare, so a person transcribes it from screenshots; this turns the table into the source
 * the daily run reads. Rules: "+ incontro con X" → special, with the guest; section "Anteprima" → special;
 * "(ita)" → Italian version, otherwise v.o. only when the notes say "v.o."; director and year from the
 * "- **Titolo** … regia di X, … 2026" notes above the table. Then: pnpm test, commit, deploy the function.
 */
import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2] ?? "refs/godard-programma-2026-12.md";
const text = readFileSync(file, "utf8");
const MONTHS: Record<string, number> = { gen: 1, feb: 2, mar: 3, apr: 4, mag: 5, giu: 6, lug: 7, ago: 8, set: 9, ott: 10, nov: 11, dic: 12 };
const firstYear = Number(text.match(/\b(20\d\d)\b/)?.[1] ?? new Date().getFullYear());

const known = new Map<string, { director: string; year?: number }>();
for (const m of text.matchAll(/^- \*\*(.+?)\*\*.*?regia di ([^,]+),.*?\b((?:19|20)\d\d)\b/gm)) {
  known.set(m[1].trim().toLowerCase(), { director: m[2].trim(), year: Number(m[3]) });
}

let lastMonth = 0;
let year = firstYear;
const screenings = [];
for (const line of text.split(/\r?\n/)) {
  const cells = line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  if (cells.length !== 5) continue;
  const day = cells[0].match(/^\w{3} (\d{1,2}) (\w{3})$/);
  if (!day || !/^\d{1,2}:\d{2}$/.test(cells[1]) || !MONTHS[day[2]]) continue;
  const month = MONTHS[day[2]];
  if (month < lastMonth) year++; // dic → gen
  lastMonth = month;
  let title = cells[2];
  let guest: string | undefined;
  if (title.includes(" + incontro con ")) [title, guest] = title.split(" + incontro con ");
  const ita = /\(ita\)/i.test(title);
  title = title.replace(/\s*\(ita\)\s*/i, "").trim();
  const notes = cells[4];
  screenings.push({
    date: `${year}-${String(month).padStart(2, "0")}-${String(Number(day[1])).padStart(2, "0")}`,
    time: cells[1].padStart(5, "0"),
    title,
    section: cells[3],
    vo: !ita && /v\.o\./i.test(notes),
    special: !!guest || cells[3] === "Anteprima",
    ...(guest ? { guest: guest.trim() } : {}),
    // at the Godard the guest of a "Film+Talk" is the director: a hint for TMDB when the notes say nothing
    ...(known.get(title.toLowerCase()) ?? (guest ? { director: guest.trim() } : {})),
  });
}
if (!screenings.length) throw new Error(`${file}: nessuna riga della tabella letta`);
const out = {
  source: `Biglietteria Fondazione Prada (immagini), trascritta da ${file}`,
  updated: new Date().toISOString().slice(0, 10),
  url: "https://ticketing.fondazioneprada.org/ticketing/UIPublic/CinemaHome.aspx",
  screenings,
};
writeFileSync("scrapers/__data__/godard.json", JSON.stringify(out, null, 1) + "\n");
console.log(`${screenings.length} proiezioni scritte in scrapers/__data__/godard.json`);
