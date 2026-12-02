import { describe, expect, it } from "vitest";
import type { BoardFilm } from "@/lib/board";
import { categories } from "@/lib/categories";
import { buildIcs, overlaps, savedId, upcoming, type SavedItem } from "@/lib/saved";
import { applyFilter, band, vetrina } from "@/lib/vetrina";

const film = (id: number, title: string, starts: [string, string, boolean?][], tags: string[] = [], tmdbId = id): BoardFilm => ({
  id, tmdbId, title, originalTitle: null, subtitle: null, director: null, year: null, runtime: 120, poster: null, trailer: null, tags, accent: null,
  screenings: starts.map(([cinemaId, startsAt, vo]) => ({ cinemaId, startsAt, vo: !!vo, special: false, url: null })),
});
const TZ = "Europe/Rome";
const km = (id: string) => ({ arlecchino: 0.6, anteo: 1.7, beltrade: 2.1 })[id];

describe("Stasera come vetrina", () => {
  const films = [
    film(1, "2001", [["arlecchino", "2026-12-02T17:00:00Z", true]], ["restauro", "classico"]), // 18:00
    film(2, "Fjord", [["anteo", "2026-12-02T19:00:00Z"], ["beltrade", "2026-12-02T17:00:00Z"]]), // 20:00, 18:00
    film(3, "Look Back", [["anteo", "2026-12-02T14:50:00Z"]]), // 15:50
    film(4, "Lontano", [["mic", "2026-12-02T18:00:00Z"]]), // fuori dal raggio
    film(5, "Domani", [["anteo", "2026-12-03T09:00:00Z"]]), // 10:00 di giovedì
  ];
  const watch = (f: BoardFilm) => f.id === 2;

  it("una riga per proiezione, per orario; a parità d'ora prima la watchlist", () => {
    const { slots, tomorrow } = vetrina(films, km, new Date("2026-12-02T15:00:00Z"), TZ, watch);
    expect(tomorrow).toBe(false);
    expect(slots.map((x) => `${x.f.title}@${x.s.cinemaId}`)).toEqual(["Look Back@anteo", "Fjord@beltrade", "2001@arlecchino", "Fjord@anteo"]);
  });
  it("tiene ciò che è iniziato da meno di 15 minuti, scarta il resto", () => {
    const { slots } = vetrina(films, km, new Date("2026-12-02T15:00:00Z"), TZ, watch); // 16:00: Look Back iniziato alle 15:50
    expect(slots[0].f.title).toBe("Look Back");
    const later = vetrina(films, km, new Date("2026-12-02T15:10:00Z"), TZ, watch); // 16:10: 20 minuti dopo
    expect(later.slots.some((x) => x.f.title === "Look Back")).toBe(false);
  });
  it("dopo l'ultima proiezione mostra domani", () => {
    const r = vetrina(films, km, new Date("2026-12-02T21:30:00Z"), TZ, watch);
    expect(r.tomorrow).toBe(true);
    expect(r.day).toBe("2026-12-03");
    expect(r.slots.map((x) => x.f.title)).toEqual(["Domani"]);
  });
  it("fasce e filtri", () => {
    expect(["10:00", "15:50", "18:00", "21:59", "22:00"].map(band)).toEqual(["mattina", "pomeriggio", "sera", "sera", "tardi"]);
    const { slots } = vetrina(films, km, new Date("2026-12-02T15:00:00Z"), TZ, watch);
    expect(applyFilter(slots, "vo").map((x) => x.f.title)).toEqual(["2001"]);
    expect(applyFilter(slots, "restaurati").map((x) => x.f.title)).toEqual(["2001"]);
    expect(applyFilter(slots, "watchlist").every((x) => x.f.title === "Fjord")).toBe(true);
    expect(applyFilter(slots, "vicini").some((x) => x.s.cinemaId === "beltrade")).toBe(false);
  });
});

describe("etichette", () => {
  it("ordine fisso: watchlist, restaurato, VO; per una proiezione conta solo la sua VO", () => {
    const f = film(1, "2001", [["arlecchino", "2026-12-02T17:00:00Z", true], ["anteo", "2026-12-03T17:00:00Z", false]], ["restauro"]);
    expect(categories(f, true)).toEqual(["watchlist", "restaurato", "vo"]);
    expect(categories(f, false, f.screenings[1])).toEqual(["restaurato"]);
  });
});

describe("Salvati e file per il calendario", () => {
  const it2001: SavedItem = { id: savedId(1, "arlecchino", "2026-12-02T17:00:00Z"), filmId: 1, title: "2001: Odissea nello spazio", start: "2026-12-02T17:00:00Z", durationMin: 141, cinemaId: "arlecchino", cinema: "Cineteca Arlecchino", tickets: "https://example.org/b?x=1,2" };
  const fjord: SavedItem = { id: savedId(2, "anteo", "2026-12-02T19:00:00Z"), filmId: 2, title: "Fjord", start: "2026-12-02T19:00:00Z", durationMin: 147, cinemaId: "anteo", cinema: "Anteo Palazzo del Cinema", tickets: null };
  const late: SavedItem = { ...fjord, id: "x", title: "L'essere amato", start: "2026-12-02T20:45:00Z", durationMin: null };

  it("segnala le sovrapposizioni (2001 finisce alle 20:21, Fjord comincia alle 20:00)", () => {
    const o = overlaps([late, fjord, it2001]);
    expect(o.get(it2001.id)).toEqual(["Fjord"]);
    expect(o.get(fjord.id)).toEqual(["2001: Odissea nello spazio", "L'essere amato"]);
  });
  it("scarta le proiezioni già iniziate", () => {
    expect(upcoming([it2001, fjord], new Date("2026-12-02T18:00:00Z")).map((x) => x.title)).toEqual(["Fjord"]);
  });
  it("un VCALENDAR con un VEVENT per proiezione, UID stabile, orari UTC, promemoria un'ora prima", () => {
    const ics = buildIcs([fjord, it2001], "https://bijouxfilms.com", new Date("2026-12-01T10:00:00Z"));
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics).toContain("UID:1-arlecchino-2026-12-02T17-00-00Z@bijouxfilms.com");
    expect(ics).toContain("DTSTART:20261202T170000Z");
    expect(ics).toContain("DTEND:20261202T192100Z");
    expect(ics).toContain("TRIGGER:-PT60M");
    expect(ics).toContain("SUMMARY:2001: Odissea nello spazio");
    expect(ics.indexOf("2001")).toBeLessThan(ics.indexOf("SUMMARY:Fjord")); // in ordine di orario
    expect(ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
    expect(buildIcs([it2001], "https://bijouxfilms.com", new Date("2026-12-01T10:00:00Z"))).toBe(buildIcs([it2001], "https://bijouxfilms.com", new Date("2026-12-01T10:00:00Z")));
  });
});
