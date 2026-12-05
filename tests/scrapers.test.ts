import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CINEMAS } from "@/lib/cinemas";
import { SCRAPERS, sanitize, upcomingOrThrow } from "@/scrapers";
import { parseProgrammeText, pdfToText } from "@/scrapers/godard";
import { cleanTitle } from "@/scrapers/_text";

/** Fixtures were saved on 2026-11-20 (Milan) — parsers that depend on "today" use that date. */
const FIXTURE_NOW = new Date("2026-11-20T09:00:00Z");
const dir = path.join(__dirname, "..", "scrapers", "__fixtures__");

async function load(fixture: string, format: "text" | "pdf" | "cine-colombia" | "cinemateca" | "mailticket" | "manual") {
  const buf = readFileSync(path.join(dir, fixture));
  if (format === "cinemateca") {
    // the agenda plus one film page (Pulse), as fetchBundle would return them
    const pulse = readFileSync(path.join(dir, "cinemateca-bogota-pulse.html"), "utf8");
    return JSON.stringify({ grid: buf.toString("utf8"), details: { "https://cinematecadebogota.gov.co/node/peliculas/4086?sede=11": pulse } });
  }
  return format === "pdf" ? pdfToText(new Uint8Array(buf)) : buf.toString("utf8");
}

describe("cleanTitle", () => {
  it("toglie le etichette in testa e in coda, non dentro il titolo", () => {
    expect(cleanTitle("ANTEPRIMA. EVENTO 10 V.O. SOTT. ITA YOU CAN SEE EVERYTHING")).toMatchObject({ title: "You Can See Everything", vo: true, special: true });
    expect(cleanTitle("L'INCONTRO").title).toBe("L'Incontro");
    expect(cleanTitle("Peccato originale").title).toBe("Peccato originale");
    expect(cleanTitle("FJORD | FILM IN NORVEGESE")).toMatchObject({ title: "Fjord", vo: true });
    expect(cleanTitle("Pinocchio (Ried.)").title).toBe("Pinocchio");
    expect(cleanTitle("NEW! DUNE PARTE TRE | ANTEPRIMA").title).toBe("Dune Parte Tre");
  });
});

describe("scraper delle sale su fixture", () => {
  it("copre esattamente le sale del catalogo, 14 a Milano", () => {
    expect(Object.keys(SCRAPERS).sort()).toEqual(CINEMAS.map((c) => c.id).sort());
    expect(CINEMAS.filter((c) => c.city === "milano")).toHaveLength(14);
  });

  for (const def of Object.values(SCRAPERS)) {
    it(`${def.id}: ≥1 proiezione con titolo, data, ora e sala`, async () => {
      const rows = sanitize(def.parse(await load(def.fixture, def.format), FIXTURE_NOW));
      expect(rows.length, `${def.id} ha restituito 0 righe`).toBeGreaterThan(0);
      for (const r of rows) {
        expect(r.cinemaId).toBe(def.id);
        expect(r.title.trim().length).toBeGreaterThan(0);
        expect(r.title).not.toMatch(/v\.\s?o\.|sott\.?\s?ita/i);
        const t = new Date(r.startsAt);
        expect(Number.isNaN(t.getTime())).toBe(false);
        // listings are for this period, not garbage years
        expect(t.getUTCFullYear()).toBeGreaterThanOrEqual(2026);
        expect(t.getTime()).toBeLessThan(Date.UTC(2027, 6, 1));
      }
    });
  }

  it("godard, vecchio PDF: legge Fjord il 20/11 alle 20:30 (ora di Milano)", async () => {
    const rows = parseProgrammeText(await load("godard.pdf", "pdf"), "https://www.fondazioneprada.org/cinema-godard/").map((r) => ({ ...r, cinemaId: "godard" as const }));
    const fjord = rows.find((r) => r.title === "Fjord" && r.startsAt === "2026-11-20T19:30:00.000Z");
    expect(fjord?.director).toBe("Cristian Mungiu");
    expect(rows.some((r) => r.title.startsWith("D.O.A."))).toBe(true);
  });

  it("godard, fonte manuale: 54 proiezioni dal 3/12, v.o. e incontri dalla trascrizione", async () => {
    const rows = sanitize(SCRAPERS.godard.parse(await load("../__data__/godard.json", "manual"), FIXTURE_NOW));
    expect(rows).toHaveLength(54);
    // gio 3 dic 18:30 a Milano = 17:30 UTC
    expect(rows.find((r) => r.title === "Bellissima")?.startsAt).toBe("2026-12-03T17:30:00.000Z");
    const corsetto = rows.filter((r) => r.title === "Il corsetto");
    expect(corsetto.some((r) => r.vo) && corsetto.some((r) => !r.vo)).toBe(true);
    expect(rows.find((r) => r.title === "Girlfriends")?.special).toBe(true);
    expect(rows.find((r) => r.title.startsWith("Minotaur"))).toMatchObject({ vo: true, director: "Andrey Zvyagintsev" });
  });

  it("palestrina: Fjord doppiato ven 20 alle 18:00, in v.o. lun 23 alle 21:00", async () => {
    const rows = SCRAPERS.palestrina.parse(await load("palestrina.html", "text"), FIXTURE_NOW);
    const fri = rows.find((r) => r.title === "Fjord" && r.startsAt === "2026-11-20T17:00:00.000Z");
    const mon = rows.find((r) => r.title === "Fjord" && r.startsAt === "2026-11-23T20:00:00.000Z");
    expect(fri?.vo).toBe(false);
    expect(mon?.vo).toBe(true);
  });

  it("cinemino: la vista settimanale resta in novembre fino al 30 e passa a dicembre dopo", async () => {
    const rows = SCRAPERS.cinemino.parse(await load("cinemino.html", "text"), FIXTURE_NOW);
    expect(rows.some((r) => r.startsAt.startsWith("2026-11-20"))).toBe(true);
    expect(rows.every((r) => r.startsAt >= "2026-11-19")).toBe(true);
  });

  it("cinemateca di Bogotá: orari nel fuso di Bogotá, solo da oggi in poi", async () => {
    const rows = sanitize(SCRAPERS["cinemateca-bogota"].parse(await load("cinemateca-bogota.html", "cinemateca"), FIXTURE_NOW));
    // "Pulse (Kairo)", Sala 2, Noviembre 28 8:00 pm → 01:00 UTC del 29 (Bogotá è UTC-5)
    const pulse = rows.find((r) => r.title === "Pulse (Kairo)");
    expect(pulse?.startsAt).toBe("2026-11-29T01:00:00.000Z");
    // from the film page: director, year, Japanese with Spanish subtitles, the Cinemateca's poster
    expect(pulse).toMatchObject({ director: "Kiyoshi Kurosawa", year: 2001, vo: true });
    expect(pulse?.poster).toMatch(/^https:\/\/cinematecadebogota\.gov\.co\/sites\/default\/files\//);
    // festival programme codes are dropped from the title
    expect(rows.some((r) => /^[A-Z0-9-]+ \|/.test(r.title))).toBe(false);
    expect(rows.some((r) => r.title === "Competencia Internacional Animación 1")).toBe(true);
    expect(rows.every((r) => r.startsAt >= "2026-11-20T05:00:00.000Z")).toBe(true);
    expect(rows.length).toBeGreaterThan(20);
  });

  it("cine colombia santafé: titoli in spagnolo, orari con il fuso della sede, v.o. dagli attributi", async () => {
    const rows = sanitize(SCRAPERS["cinecolombia-santafe"].parse(await load("cine-colombia-santafe.json", "cine-colombia"), FIXTURE_NOW));
    expect(rows.length).toBeGreaterThan(50);
    expect(rows.some((r) => /Juegos del Hambre/.test(r.title))).toBe(true);
    // the original title travels along for TMDB, the printed one stays Spanish
    expect(rows.find((r) => r.title === "Spider-Man:Un Nuevo Día")?.originalTitle).toBe("Spider- Man: Brand New New Day");
    expect(rows.some((r) => r.vo)).toBe(true);
    expect(rows.some((r) => !r.vo)).toBe(true);
  });

  it("roma: 11 sale, 5 su 18tickets, 4 su movieplayer (solo oggi)", () => {
    const roma = CINEMAS.filter((c) => c.city === "roma");
    expect(roma).toHaveLength(11);
    expect(roma.filter((c) => c.todayOnly).map((c) => c.id).sort()).toEqual(["eden", "intrastevere", "nuovo-sacher", "tibur"]);
  });

  it("troisi: JSON-LD, orari di Roma, data e VOS tolte dal titolo", async () => {
    const rows = sanitize(SCRAPERS.troisi.parse(await load("troisi.html", "text"), FIXTURE_NOW));
    expect(rows.length).toBeGreaterThan(50);
    // "Butterfly Jam - 03/12/2026 13:15" → 12:15 UTC
    expect(rows.find((r) => r.title === "Butterfly Jam" && r.startsAt === "2026-12-03T12:15:00.000Z")).toBeDefined();
    expect(rows.some((r) => /\d{2}\/\d{2}\/\d{4}|cinemini|\bvos\b/i.test(r.title))).toBe(false);
    expect(rows.some((r) => r.title === "Fjord" && r.vo)).toBe(true);
    expect(rows.every((r) => r.url.startsWith("http"))).toBe(true);
  });

  it("farnese: una settimana, v.o. dall'orario, la nota di programmazione fuori dal titolo", async () => {
    const rows = sanitize(SCRAPERS.farnese.parse(await load("farnese.html", "text"), FIXTURE_NOW));
    const days = new Set(rows.map((r) => r.startsAt.slice(0, 10)));
    expect(days.size).toBeGreaterThanOrEqual(6);
    // "WILD HORSE NINE – dal 5 novembre": 17:15 ita, 19:15 vos ita on Tue 1 Dec
    expect(rows.find((r) => r.title === "Wild Horse Nine" && r.startsAt === "2026-12-01T16:15:00.000Z")?.vo).toBe(false);
    expect(rows.find((r) => r.title === "Wild Horse Nine" && r.startsAt === "2026-12-01T18:15:00.000Z")?.vo).toBe(true);
    expect(rows.some((r) => /\bdal\b|dicembre|novembre/i.test(r.title))).toBe(false);
    expect(rows.find((r) => r.title === "Il Corsetto")?.special).toBe(true);
  });

  it("bologna e napoli: 14 e 6 sale, nessun id in comune con altre città", () => {
    expect(CINEMAS.filter((c) => c.city === "bologna")).toHaveLength(14);
    expect(CINEMAS.filter((c) => c.city === "napoli")).toHaveLength(6);
    expect(new Set(CINEMAS.map((c) => c.id)).size).toBe(CINEMAS.length);
  });

  it("torino: 8 sale, nessun id in comune con altre città", () => {
    const to = CINEMAS.filter((c) => c.city === "torino");
    expect(to).toHaveLength(8);
    expect(to.filter((c) => c.todayOnly).map((c) => c.id).sort()).toEqual(["centrale-to", "classico", "greenwich-to"]);
    expect(new Set(CINEMAS.map((c) => c.id)).size).toBe(CINEMAS.length);
  });

  it("massimo: calendario a colonne, anno dedotto, V.O. dal badge, il segnaposto del festival saltato", async () => {
    const rows = sanitize(SCRAPERS.massimo.parse(await load("massimo.html", "text"), new Date("2026-12-02T08:00:00Z")));
    expect(new Set(rows.map((r) => r.startsAt.slice(0, 10))).size).toBeGreaterThanOrEqual(6);
    // "Gio 3 Dic": 15:45 - Sala Tre, Cenere e diamanti, badge V.O. → 14:45 UTC
    expect(rows.find((r) => r.startsAt === "2026-12-03T14:45:00.000Z")).toMatchObject({ title: "Cenere e diamanti", vo: true });
    expect(rows.find((r) => r.title === "Mustang" && r.startsAt === "2026-12-03T15:00:00.000Z")?.vo).toBe(false);
    expect(rows.some((r) => /festival/i.test(r.title))).toBe(false);
    expect(rows.every((r) => r.url.startsWith("https://www.cinemamassimotorino.it/"))).toBe(true);
  });

  it("firenze e venezia: 6 e 4 sale, nessun id in comune con altre città", () => {
    expect(CINEMAS.filter((c) => c.city === "firenze")).toHaveLength(6);
    expect(CINEMAS.filter((c) => c.city === "venezia")).toHaveLength(4);
    expect(new Set(CINEMAS.map((c) => c.id)).size).toBe(CINEMAS.length);
  });

  it("verona e palermo: 4 e 5 sale, nessun id in comune con altre città", () => {
    expect(CINEMAS.filter((c) => c.city === "verona")).toHaveLength(4);
    const pa = CINEMAS.filter((c) => c.city === "palermo");
    expect(pa).toHaveLength(5);
    expect(pa.filter((c) => !c.todayOnly).map((c) => c.id)).toEqual(["rouge-et-noir"]);
    expect(new Set(CINEMAS.map((c) => c.id)).size).toBe(CINEMAS.length);
  });

  it("cinemafiume (Verona): titolo prima del genere, giorni senza anno, V.O. dall'asterisco, regia", async () => {
    const now = new Date("2026-12-04T08:00:00Z");
    const fiume = sanitize(SCRAPERS.fiume.parse(await load("fiume.html", "text"), now));
    // "martedì 8 Dicembre" / "15:15 | 18:00 | 20:45*", nota "versione originale con sottotitoli"
    expect(fiume.find((r) => r.startsAt === "2026-12-08T19:45:00.000Z")).toMatchObject({ title: "Fjord", vo: true, director: "Cristian Mungiu" });
    expect(fiume.find((r) => r.startsAt === "2026-12-08T14:15:00.000Z")?.vo).toBe(false);
    // "orari da definire" (Fargo, 11 gennaio) non diventa una proiezione
    expect(fiume.some((r) => /fargo/i.test(r.title))).toBe(false);
    // "STORIE PARALLELE (Parallel tales)": il titolo originale fra parentesi resta fuori
    const pin = sanitize(SCRAPERS.pindemonte.parse(await load("pindemonte.html", "text"), now));
    expect(pin.some((r) => r.title === "Storie Parallele")).toBe(true);
    for (const id of ["kappadue", "diamante"] as const) {
      expect(sanitize(SCRAPERS[id].parse(await load(`${id}.html`, "text"), now)).length).toBeGreaterThan(10);
    }
  });

  it("la compagnia: settimana a schede, data dal bottone, V.O. dai crediti, niente [SALETTA] nel titolo", async () => {
    const rows = sanitize(SCRAPERS.lacompagnia.parse(await load("lacompagnia.html", "text"), FIXTURE_NOW));
    expect(new Set(rows.map((r) => r.startsAt.slice(0, 10))).size).toBe(7);
    // lunedì 07/12, 15:30, "v.o. sott. italiano, inglese"
    expect(rows.find((r) => r.startsAt === "2026-12-07T14:30:00.000Z")).toMatchObject({ title: "Dispatches From The Wall Corner", vo: true });
    // "v.o. italiano" is an Italian film, not a subtitled one
    expect(rows.find((r) => r.title.startsWith("Sandokan"))?.vo).toBe(false);
    expect(rows.some((r) => /saletta|\[/i.test(r.title))).toBe(false);
  });

  it("spazio alfieri: una riga per giorno, data MM.GG.AAAA, (vos) per orario, rassegna tolta dal titolo", async () => {
    const rows = sanitize(SCRAPERS.alfieri.parse(await load("alfieri.html", "text"), FIXTURE_NOW));
    expect(new Set(rows.map((r) => r.startsAt.slice(0, 10))).size).toBeGreaterThanOrEqual(6);
    // "12.01.2026": La ballata del re delle api, 21.15 (vos) → 1 dicembre 20:15 UTC
    expect(rows.find((r) => r.startsAt === "2026-12-01T20:15:00.000Z")).toMatchObject({ title: "La ballata del re delle api", vo: true });
    expect(rows.find((r) => r.startsAt === "2026-12-01T16:30:00.000Z")?.title).toBe("Sorry We Missed You");
    // "Club kid 15.00 (ita) – 19.00 (vos)": two times in one segment
    const club = rows.filter((r) => r.title === "Club kid" && r.startsAt.startsWith("2026-12-04"));
    expect(club.map((r) => r.vo)).toEqual([false, true]);
  });

  it("wanted clan: pagina della rassegna + una pagina per film su Mailticket, regista dalla rassegna", async () => {
    const rows = sanitize(SCRAPERS.wanted.parse(await load("wanted.json", "mailticket"), FIXTURE_NOW));
    expect(rows.find((r) => r.title === "Palestina 36" && r.startsAt === "2026-12-03T18:00:00.000Z")?.director).toBe("Annemarie Jacir");
    expect(rows.every((r) => r.url.startsWith("https://www.mailticket.it/spettacolo/"))).toBe(true);
  });

  it("galliera: agenda scritta a mano, anno dalla data del post, V.O.S. e ospiti dopo il titolo", async () => {
    const rows = sanitize(SCRAPERS.galliera.parse(await load("galliera.html", "text"), FIXTURE_NOW));
    expect(rows.length).toBeGreaterThan(20);
    // "● martedì 1° dicembre / ore 21:00 L'ESSERE AMATO V.O.S.*" → 20:00 UTC
    expect(rows.find((r) => r.startsAt === "2026-12-01T20:00:00.000Z")).toMatchObject({ title: "L’Essere Amato", vo: true });
    // "ore 21.00" with a dot, guests in the room
    expect(rows.find((r) => r.startsAt === "2026-12-03T20:00:00.000Z")).toMatchObject({ title: "Alice nel Paese dei Coloni", vo: true, special: true });
    expect(rows.find((r) => r.startsAt === "2026-12-01T18:00:00.000Z")?.vo).toBe(false);
    expect(rows.every((r) => r.startsAt.startsWith("2026-12"))).toBe(true);
  });

  it("beltrade: scarta i segnaposto alle 06:00", async () => {
    const rows = sanitize(SCRAPERS.beltrade.parse(await load("beltrade.ics", "text"), FIXTURE_NOW));
    expect(rows.some((r) => /keep calm/i.test(r.title))).toBe(false);
  });
});

describe("gate: programma solo nel passato", () => {
  const row = (startsAt: string) => ({ cinemaId: "godard" as const, title: "Film", startsAt, vo: true, special: false, url: "https://x" });
  const now = new Date("2026-12-01T03:00:00Z");
  it("0 righe è un errore", () => {
    expect(() => upcomingOrThrow([], now, "Cinema Godard")).toThrow(/0 proiezioni lette/);
  });
  it("righe tutte passate (PDF del mese prima) è un errore, non un successo", () => {
    expect(() => upcomingOrThrow([row("2026-11-29T19:00:00Z"), row("2026-11-30T20:00:00Z")], now, "Cinema Godard")).toThrow(/nessuna futura/);
  });
  it("basta una proiezione futura", () => {
    expect(upcomingOrThrow([row("2026-11-30T20:00:00Z"), row("2026-12-03T17:30:00Z")], now, "Cinema Godard")).toHaveLength(2);
  });
});

describe("wanted clan: proiezione singola", () => {
  it("legge data e ora dalla pagina /evento/ (Mary Anning, sab 5/12 alle 16)", async () => {
    const { parseBundle } = await import("@/scrapers/wanted");
    const season = readFileSync(path.join(dir, "wanted-season-1203.html"), "utf8");
    const evento = readFileSync(path.join(dir, "wanted-evento.html"), "utf8");
    const rows = parseBundle({ season, films: { "https://www.mailticket.it/spettacolo/43036/mary-anning%2c-cacciatrice-di-fossili": evento } }, new Date("2026-12-03T09:00:00Z"));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ startsAt: "2026-12-05T15:00:00.000Z", director: "Marcel Barelli" });
    expect(rows[0].title.toLowerCase()).toContain("mary anning");
  });
});
