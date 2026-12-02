/** Thin TMDB v3 client (Bearer v4 read token). Responses are memoised per process. */
import { latinLetters } from "./titles";

export interface TmdbMovie {
  id: number;
  title: string;
  original_title: string;
  release_date?: string;
  poster_path?: string | null;
  vote_count?: number;
  /** English title, when the candidate also came back from an en-US search. */
  title_en?: string;
}

export interface TmdbDetails extends TmdbMovie {
  runtime?: number;
  /** Only when the original title is not in Latin script: the English one, for the second line under the title. */
  title_en?: string;
  directors: string[];
  trailer?: string;
}

/** Latin script only (accents and punctuation allowed): "Shōhei Imamura" yes, "今村昌平" no. */
export const isLatin = (s: string) => !/[^\p{Script=Latin}\p{P}\p{Zs}\p{M}]/u.test(s);

export type Crew = { id: number; job: string; name: string };

/**
 * Director names in Latin script. TMDB localises crew names and, when a person has no Italian (or
 * Spanish) name, falls back to the original script (今村昌平, اصغر فرهادی). The English credits carry
 * the romanised name: take it, matched by person id, only where the local one is not Latin.
 */
export function directorNames(local: Crew[], en: Crew[] | null): string[] {
  const enName = new Map((en ?? []).filter((c) => c.job === "Director").map((c) => [c.id, c.name]));
  return local
    .filter((c) => c.job === "Director")
    .map((c) => {
      if (isLatin(c.name)) return c.name;
      const alt = enName.get(c.id);
      return alt && isLatin(alt) ? alt : c.name;
    });
}

const BASE = "https://api.themoviedb.org/3";
const cache = new Map<string, Promise<unknown>>();

/** Called at the start of each daily run: the function process outlives a single run. */
export function clearTmdbCache() {
  cache.clear();
}

function token(): string {
  const t = process.env.TMDB_TOKEN;
  if (!t) throw new Error("TMDB_TOKEN mancante");
  return t;
}

async function get<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined) qs.set(k, String(v));
  const url = `${BASE}${path}?${qs}`;
  if (!cache.has(url)) {
    cache.set(
      url,
      fetch(url, { headers: { authorization: `Bearer ${token()}`, accept: "application/json" } }).then(async (r) => {
        if (!r.ok) throw new Error(`TMDB ${r.status} su ${path}`);
        return r.json();
      }),
    );
  }
  return cache.get(url) as Promise<T>;
}

export const tmdb = {
  async search(query: string, year?: number, language: "it-IT" | "es-CO" | "en-US" = "it-IT", region?: string): Promise<TmdbMovie[]> {
    const r = await get<{ results: TmdbMovie[] }>("/search/movie", {
      query,
      language,
      region: language === "en-US" ? undefined : (region ?? (language === "it-IT" ? "IT" : undefined)),
      include_adult: "false",
      primary_release_year: year,
    });
    return r.results.slice(0, 10);
  },

  async details(id: number, language: "it-IT" | "es-CO" = "it-IT"): Promise<TmdbDetails> {
    const r = await get<
      TmdbMovie & {
        runtime?: number;
        credits: { crew: Crew[] };
        videos: { results: { site: string; type: string; key: string; iso_639_1: string }[] };
      }
    >(`/movie/${id}`, { language, append_to_response: "credits,videos", include_video_language: `${language.slice(0, 2)},en,null` });
    const trailer =
      r.videos.results.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.iso_639_1 === language.slice(0, 2)) ??
      r.videos.results.find((v) => v.site === "YouTube" && v.type === "Trailer");
    const local = r.credits.crew.filter((c) => c.job === "Director");
    const en = local.every((c) => isLatin(c.name))
      ? null
      : await get<{ crew: Crew[] }>(`/movie/${id}/credits`, { language: "en-US" }).then((x) => x.crew, () => null);
    const title_en = latinLetters(r.original_title)
      ? undefined
      : await get<{ title: string }>(`/movie/${id}`, { language: "en-US" }).then((x) => x.title, () => undefined);
    return {
      id: r.id,
      title_en,
      // no Italian title on TMDB: it falls back to the original script (द ग्रेट शम्सुद्दीन फ़ैमिली); the English one reads
      title: latinLetters(r.title) ? r.title : (title_en ?? r.title),
      original_title: r.original_title,
      release_date: r.release_date,
      poster_path: r.poster_path,
      vote_count: r.vote_count,
      runtime: r.runtime || undefined, // TMDB says 0 when it does not know: unknown, not a zero-minute film
      directors: directorNames(local, en),
      trailer: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : undefined,
    };
  },

  /** A candidate TMDB has since removed (404) has no directors, it does not stop the match. */
  async directors(id: number): Promise<string[]> {
    return (await tmdb.details(id).catch(notFoundAsNull))?.directors ?? [];
  },

  /** Most popular person with that name working in Directing. */
  async directorByName(name: string): Promise<number | null> {
    const r = await get<{ results: { id: number; known_for_department: string }[] }>("/search/person", { query: name, include_adult: "false" });
    return r.results.find((p) => p.known_for_department === "Directing")?.id ?? null;
  },

  /** Films the person directed, titled in the city's language (with the English title alongside). */
  async directed(personId: number, local: "it-IT" | "es-CO" = "it-IT"): Promise<TmdbMovie[]> {
    const [it, en] = await Promise.all(
      ([local, "en-US"] as const).map((language) =>
        get<{ crew: (TmdbMovie & { job: string })[] }>(`/person/${personId}/movie_credits`, { language }),
      ),
    );
    const enTitle = new Map(en.crew.map((c) => [c.id, c.title]));
    return it.crew.filter((c) => c.job === "Director").map((c) => ({ ...c, title_en: enTitle.get(c.id) }));
  },
};

/** `.catch(notFoundAsNull)`: a TMDB 404 (film removed or merged) becomes null, anything else still throws. */
export function notFoundAsNull(e: unknown): null {
  if (e instanceof Error && /^TMDB 404 /.test(e.message)) return null;
  throw e;
}

export const posterUrl =(path: string | null | undefined, size: "w342" | "w500" | "w780" = "w500") =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
