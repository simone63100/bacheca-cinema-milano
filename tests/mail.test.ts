import { describe, expect, it } from "vitest";
import { groupHits, renderFomoMail } from "@/lib/mail";
import type { FomoHit } from "@/lib/fomo";

const s = (startsAt: string) => ({ filmId: 1, tmdbId: 10, cinemaId: "arlecchino", startsAt, special: false });

describe("mail FOMO", () => {
  // the case from Simone's mail (3 Dec): Naked in watchlist_last AND rare_event, same cinemas and times
  const hits: FomoHit[] = [
    { filmId: 1, rule: "watchlist_last", screenings: [s("2026-12-04T19:00:00Z"), s("2026-12-05T19:00:00Z")] },
    { filmId: 1, rule: "rare_event", screenings: [s("2026-12-04T19:00:00Z"), s("2026-12-05T19:00:00Z")] },
    { filmId: 2, rule: "rare_event", screenings: [{ ...s("2026-12-06T19:00:00Z"), filmId: 2 }] },
  ];
  const films = [
    { filmId: 1, tmdbId: 10, title: "Naked – Nudo", rerun: true, poster: "https://image.tmdb.org/t/p/w500/naked.jpg" },
    { filmId: 2, tmdbId: 20, title: "The Dreamers", rerun: true, poster: null },
  ];

  it("un blocco per film, con la ragione più forte e le proiezioni senza doppioni", () => {
    const g = groupHits(hits);
    expect(g).toHaveLength(2);
    expect(g[0]).toMatchObject({ filmId: 1, rule: "watchlist_last", rules: ["watchlist_last", "rare_event"] });
    expect(g[0].screenings).toHaveLength(2);
  });

  it("il titolo compare una volta sola, con locandina, logo e colori del sito", () => {
    const m = renderFomoMail(hits, films, "https://bijouxfilms.com");
    expect(m.html.match(/Naked – Nudo/g)).toHaveLength(1);
    expect(m.html).toContain('src="https://image.tmdb.org/t/p/w500/naked.jpg"');
    expect(m.html).toContain('src="https://bijouxfilms.com/mail-logo.png"');
    expect(m.html).toContain("#f78b43");
    expect(m.html).not.toContain("#0d0c0b"); // old dark palette gone
    expect(m.subject).toBe("Bijoux · Naked – Nudo e altri 1");
  });
});
