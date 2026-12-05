import { CINEMAS, cinemaById } from "@/lib/cinemas";
import { cityById } from "@/lib/cities";
import { hourIn } from "@/lib/time";
import type { CinemaId, Screening } from "@/lib/types";
import { fetchBytes, fetchText } from "./_http";
import { parse18tickets } from "./_18tickets";
import { parseIcs } from "./_ics";
import { parseMovieplayer } from "./_movieplayer";
import * as cineColombia from "./cine-colombia";
import * as cinemateca from "./cinemateca-bogota";
import * as cinemino from "./cinemino";
import * as colosseo from "./colosseo";
import * as farnese from "./farnese";
import * as alfieri from "./alfieri";
import * as galliera from "./galliera";
import * as lacompagnia from "./lacompagnia";
import * as massimo from "./massimo";
import * as cinemafiume from "./cinemafiume";
import * as godard from "./godard";
import godardProgramme from "./__data__/godard.json";
import * as palestrina from "./palestrina";
import * as troisi from "./troisi";
import * as wanted from "./wanted";

export interface ScraperDef {
  id: CinemaId;
  /** File name under scrapers/__fixtures__/. */
  fixture: string;
  /** "pdf" sources are converted to text before parse(). */
  format: "text" | "pdf" | "cine-colombia" | "cinemateca" | "mailticket" | "manual";
  parse(body: string, now: Date): Screening[];
}

const src = (id: CinemaId) => cinemaById(id).source;

/** A cinema read with a shared parser, fixture named after its id. */
const t18 = (id: CinemaId): ScraperDef => ({ id, fixture: `${id}.html`, format: "text", parse: (b) => parse18tickets(b, id) });
const mp = (id: CinemaId): ScraperDef => ({ id, fixture: `${id}.html`, format: "text", parse: (b, n) => parseMovieplayer(b, id, src(id), n) });

export const SCRAPERS: Record<CinemaId, ScraperDef> = {
  palestrina: { id: "palestrina", fixture: "palestrina.html", format: "text", parse: (b, n) => palestrina.parse(b, n, src("palestrina")) },
  arlecchino: { id: "arlecchino", fixture: "arlecchino.html", format: "text", parse: (b) => parse18tickets(b, "arlecchino") },
  mic: { id: "mic", fixture: "mic.html", format: "text", parse: (b) => parse18tickets(b, "mic") },
  // manual source: the programme is an image behind Cloudflare, transcribed into scrapers/__data__/godard.json
  godard: { id: "godard", fixture: "../__data__/godard.json", format: "manual", parse: (b) => godard.parseManual(b) },
  anteo: { id: "anteo", fixture: "anteo.html", format: "text", parse: (b) => parse18tickets(b, "anteo") },
  citylife: { id: "citylife", fixture: "citylife.html", format: "text", parse: (b) => parse18tickets(b, "citylife") },
  colosseo: { id: "colosseo", fixture: "colosseo.html", format: "text", parse: (b, n) => colosseo.parse(b, n, src("colosseo")) },
  beltrade: { id: "beltrade", fixture: "beltrade.ics", format: "text", parse: (b) => parseIcs(b, "beltrade", cinemaById("beltrade").url) },
  arcobaleno: { id: "arcobaleno", fixture: "arcobaleno.html", format: "text", parse: (b, n) => parseMovieplayer(b, "arcobaleno", src("arcobaleno"), n) },
  cinemino: { id: "cinemino", fixture: "cinemino.html", format: "text", parse: (b, n) => cinemino.parse(b, n, src("cinemino")) },
  ariosto: { id: "ariosto", fixture: "ariosto.html", format: "text", parse: (b) => parse18tickets(b, "ariosto") },
  centrale: { id: "centrale", fixture: "centrale.html", format: "text", parse: (b, n) => parseMovieplayer(b, "centrale", src("centrale"), n) },
  wanted: { id: "wanted", fixture: "wanted.json", format: "mailticket", parse: (b, n) => wanted.parseBundle(JSON.parse(b) as wanted.WantedBundle, n) },
  mexico: { id: "mexico", fixture: "mexico.html", format: "text", parse: (b, n) => parseMovieplayer(b, "mexico", src("mexico"), n) },
  // Roma
  "nuovo-olimpia": { id: "nuovo-olimpia", fixture: "nuovo-olimpia.html", format: "text", parse: (b) => parse18tickets(b, "nuovo-olimpia") },
  "quattro-fontane": { id: "quattro-fontane", fixture: "quattro-fontane.html", format: "text", parse: (b) => parse18tickets(b, "quattro-fontane") },
  "giulio-cesare": { id: "giulio-cesare", fixture: "giulio-cesare.html", format: "text", parse: (b) => parse18tickets(b, "giulio-cesare") },
  greenwich: { id: "greenwich", fixture: "greenwich.html", format: "text", parse: (b) => parse18tickets(b, "greenwich") },
  mignon: { id: "mignon", fixture: "mignon.html", format: "text", parse: (b) => parse18tickets(b, "mignon") },
  troisi: { id: "troisi", fixture: "troisi.html", format: "text", parse: (b) => troisi.parse(b, src("troisi")) },
  farnese: { id: "farnese", fixture: "farnese.html", format: "text", parse: (b) => farnese.parse(b, src("farnese")) },
  "nuovo-sacher": { id: "nuovo-sacher", fixture: "nuovo-sacher.html", format: "text", parse: (b, n) => parseMovieplayer(b, "nuovo-sacher", src("nuovo-sacher"), n) },
  eden: { id: "eden", fixture: "eden.html", format: "text", parse: (b, n) => parseMovieplayer(b, "eden", src("eden"), n) },
  intrastevere: { id: "intrastevere", fixture: "intrastevere.html", format: "text", parse: (b, n) => parseMovieplayer(b, "intrastevere", src("intrastevere"), n) },
  tibur: { id: "tibur", fixture: "tibur.html", format: "text", parse: (b, n) => parseMovieplayer(b, "tibur", src("tibur"), n) },
  // Bologna
  "modernissimo-bo": t18("modernissimo-bo"),
  lumiere: t18("lumiere"),
  cervi: t18("cervi"),
  fossolo: t18("fossolo"),
  medica: t18("medica"),
  jolly: t18("jolly"),
  "arlecchino-bo": t18("arlecchino-bo"),
  odeon: mp("odeon"),
  rialto: mp("rialto"),
  "roma-dessai": mp("roma-dessai"),
  europa: mp("europa"),
  chaplin: mp("chaplin"),
  bellinzona: mp("bellinzona"),
  galliera: { id: "galliera", fixture: "galliera.html", format: "text", parse: (b, n) => galliera.parse(b, src("galliera"), n) },
  // Napoli
  metropolitan: t18("metropolitan"),
  "modernissimo-na": mp("modernissimo-na"),
  vittoria: mp("vittoria"),
  "america-hall": mp("america-hall"),
  filangieri: mp("filangieri"),
  plaza: mp("plaza"),
  // Torino
  massimo: { id: "massimo", fixture: "massimo.html", format: "text", parse: (b, n) => massimo.parse(b, src("massimo"), n) },
  nazionale: t18("nazionale"),
  eliseo: t18("eliseo"),
  "fratelli-marx": t18("fratelli-marx"),
  "due-giardini": t18("due-giardini"),
  "centrale-to": mp("centrale-to"),
  "greenwich-to": mp("greenwich-to"),
  classico: mp("classico"),
  // Firenze
  lacompagnia: { id: "lacompagnia", fixture: "lacompagnia.html", format: "text", parse: (b) => lacompagnia.parse(b, src("lacompagnia")) },
  alfieri: { id: "alfieri", fixture: "alfieri.html", format: "text", parse: (b) => alfieri.parse(b, src("alfieri")) },
  fiorella: mp("fiorella"),
  flora: mp("flora"),
  principe: mp("principe"),
  portico: mp("portico"),
  // Venezia
  giorgione: mp("giorgione"),
  rossini: mp("rossini"),
  candiani: mp("candiani"),
  "palazzo-ve": mp("palazzo-ve"),
  // Verona
  fiume: { id: "fiume", fixture: "fiume.html", format: "text", parse: (b, n) => cinemafiume.parse(b, "fiume", src("fiume"), n) },
  kappadue: { id: "kappadue", fixture: "kappadue.html", format: "text", parse: (b, n) => cinemafiume.parse(b, "kappadue", src("kappadue"), n) },
  diamante: { id: "diamante", fixture: "diamante.html", format: "text", parse: (b, n) => cinemafiume.parse(b, "diamante", src("diamante"), n) },
  pindemonte: { id: "pindemonte", fixture: "pindemonte.html", format: "text", parse: (b, n) => cinemafiume.parse(b, "pindemonte", src("pindemonte"), n) },
  // Palermo
  "rouge-et-noir": t18("rouge-et-noir"),
  "lux-pa": mp("lux-pa"),
  tiffany: mp("tiffany"),
  gaudium: mp("gaudium"),
  "ariston-pa": mp("ariston-pa"),
  "cinecolombia-santafe": {
    id: "cinecolombia-santafe",
    fixture: "cine-colombia-santafe.json",
    format: "cine-colombia",
    parse: (b) => cineColombia.parseBundle(JSON.parse(b) as cineColombia.CcBundle, "cinecolombia-santafe", "6659", src("cinecolombia-santafe")),
  },
  "cinemateca-bogota": {
    id: "cinemateca-bogota",
    fixture: "cinemateca-bogota.html",
    format: "cinemateca",
    parse: (b, n) => cinemateca.parseBundle(JSON.parse(b) as cinemateca.CinematecaBundle, n, src("cinemateca-bogota")),
  },
};

const NOT_A_FILM = /^(visita|presentaz|laboratorio|aperitivo|concerto|reading|dj set|live set)\b/i;

/** Drops non-film events, pre-dawn placeholders (e.g. Beltrade's 06:00 "KEEP CALM"), duplicates, and empty titles. */
export function sanitize(rows: Screening[]): Screening[] {
  const seen = new Set<string>();
  return rows.filter((r) => {
    const h = hourIn(cityById(cinemaById(r.cinemaId).city).tz, r.startsAt); // local hour in the cinema's city
    if (!r.title || h < 8 || NOT_A_FILM.test(r.title)) return false;
    const k = `${r.cinemaId}|${r.title.toLowerCase()}|${r.startsAt}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export async function readSource(def: ScraperDef): Promise<string> {
  const url = src(def.id);
  if (def.format === "manual") return JSON.stringify(godardProgramme);
  if (def.format === "pdf") return godard.pdfToText(await fetchBytes(url));
  if (def.format === "cine-colombia") return JSON.stringify(await cineColombia.fetchBundle(url, "6659"));
  if (def.format === "cinemateca") return JSON.stringify(await cinemateca.fetchBundle(url));
  if (def.format === "mailticket") return JSON.stringify(await wanted.fetchBundle(url));
  return fetchText(url);
}

/**
 * 0 rows is an error, and so is a programme that is entirely in the past: a source that stopped
 * updating (Godard's monthly PDF still on November in December) must fail loudly, not count as read.
 */
export function upcomingOrThrow(rows: Screening[], now: Date, name: string): Screening[] {
  if (rows.length === 0) throw new Error(`${name}: 0 proiezioni lette`);
  const upcoming = rows.filter((r) => new Date(r.startsAt) > now);
  if (upcoming.length === 0) {
    const last = rows.map((r) => r.startsAt).sort().at(-1);
    throw new Error(`${name}: ${rows.length} proiezioni lette ma nessuna futura (l'ultima è ${last}): la fonte non è aggiornata`);
  }
  return rows;
}

/** Live scrape of one cinema. */
export async function scrape(id: CinemaId, now = new Date()): Promise<Screening[]> {
  const def = SCRAPERS[id];
  return upcomingOrThrow(sanitize(def.parse(await readSource(def), now)), now, cinemaById(id).name);
}

export const ALL_CINEMA_IDS = CINEMAS.map((c) => c.id);
