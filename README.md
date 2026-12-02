# Bijoux

**What's on in arthouse cinemas near you, in one place.**

Bijoux reads the listings of independent cinemas (Milan, Rome, Bologna, Naples and Bogotá) every day. It matches each title to the right film and shows everything as a poster wall: what's on tonight, near you, and what is about to leave the screens. If you link your Letterboxd account, it emails you when a film from your watchlist is about to disappear.

Live: **https://bijouxfilms.com**

<p>
  <img src="docs/screens/home-390.png" width="260" alt="Bijoux on a phone: Cover Flow of the posters on today">
  <img src="docs/screens/pannello-390.png" width="260" alt="A film's panel: cinemas and showtimes near you">
  <img src="docs/screens/per-sala-390.png" width="260" alt="By cinema: one cinema's programme, day by day">
</p>
<img src="docs/screens/home-1280.png" width="800" alt="Bijoux on desktop">

## What it does

- **Per te / Stasera / Per sala.** Hard-to-catch films first (few screenings, last nights, special events, original language), tonight's screenings, or one cinema's programme day by day.
- **Near you.** The city and the "near me" radius come from your position. Otherwise you pick a city and a neighbourhood. Your position stays in the browser and is never sent to the server.
- **Each city in its own time zone.** "Tonight" and "last nights" are counted in the city's time zone, so Bogotá is not seen from Milan's clock.
- **Titles as the cinema prints them**, original title in brackets, with TMDB poster, director, runtime and trailer.
- **FOMO emails** (optional, with Letterboxd): a film from your watchlist about to leave, a favourite in a special screening, a one-off event. At most one email a day.

## How it works

```
cinema websites ──► scrapers (HTML, PDF, iCal, JSON) ──► TMDB matching ──► Postgres ──► Next.js board
                                            ▲                                   │
                         Neon schedule trigger (one per city)            FOMO emails (Resend)
```

- **Scrapers** (`scrapers/`): one parser per source format. A parser that returns 0 screenings is an error, not a quiet day. Each source has a saved fixture and a test. Requests are polite: one per page, with a declared User-Agent and no retry bursts.
- **Matching** (`lib/match.ts`): printed title → TMDB id, scored on title similarity, year and director, using the director's filmography when search misses. It is checked against hand-labelled sets (`pnpm eval:match`, `pnpm eval:bogota`, `pnpm eval:holdout`), which fail below 90%.
- **Pipeline** (`lib/pipeline.ts`, `functions/daily.ts`): a Neon Function runs once per city, called by a Neon schedule trigger (daily for the Italian cities, weekly for Bogotá). A freshness guard shows a banner and alerts the admin when a city's data goes stale.
- **App** (`app/`, `components/`): Next.js 15 on Cloudflare Workers (OpenNext), Neon Postgres and Neon Auth (email/password or Google).

## Run it locally

```bash
pnpm install
cp .dev.vars.example .dev.vars   # fill in Neon, TMDB, Neon Auth (Resend optional)
cp .dev.vars .env.local
pnpm db:migrate
pnpm scrape --dry --city=milano  # live read of one city, nothing written
pnpm dev
```

| command | what it checks |
|---|---|
| `pnpm typecheck` · `pnpm lint` · `pnpm test` | types, lint, scrapers on fixtures, FOMO rules, time zones |
| `pnpm e2e` | Playwright at 375 and 1280 px: no page scroll, Per sala, panel, sign-in, city switch |
| `pnpm eval:match` | TMDB matching on labelled titles (≥ 90%) |
| `pnpm scrape --dry --city=<id>` | the live scrape of a city, per cinema |

Deploy: `pnpm run deploy` (Cloudflare Workers). Note that `pnpm deploy` is a pnpm built-in, not this script.

## Adding a city or a cinema

1. Add the city to `lib/cities.ts` (time zone, TMDB language, neighbourhoods) and its cinemas to `lib/cinemas.ts`.
2. Write a parser in `scrapers/` or reuse a shared one (`_18tickets`, `_movieplayer`, `_ics`, `_jsonld`), save a fixture and add a test.
3. Check with `pnpm scrape --dry --city=<id>`, then add a schedule trigger with the city as path (`/<id>`).

## Credits

Film data and posters from [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB. Listings belong to the cinemas; Bijoux links to each one's own page to book.

Made by [Simone](https://github.com/simone63100) and [Alberto Di Maria](https://github.com/albedimaria).

## License

[AGPL-3.0](LICENSE). You can use, change and host it; if you run a modified version as a service, you share its source.
