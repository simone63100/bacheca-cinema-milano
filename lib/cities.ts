import type { LatLng } from "./geo";
import { distanceKm } from "./geo";

export type CityId = "milano" | "roma" | "bologna" | "napoli" | "torino" | "firenze" | "venezia" | "verona" | "palermo" | "bogota";

export interface City extends LatLng {
  id: CityId;
  name: string;
  /** IANA zone: every time shown or reasoned about in this city uses it. */
  tz: string;
  /** TMDB search language for titles printed by this city's cinemas. */
  tmdbLang: "it-IT" | "es-CO";
  tmdbRegion: "IT" | "CO";
  /** Freshness guard: older than this → banner + one admin alert (daily vs weekly scrape). */
  staleAfterHours: number;
  /**
   * Which title the board shows: "tmdb" = TMDB's localised title (Milano, Italian),
   * "sala" = as printed by the city's cinemas (Bogotá: TMDB has no reliable es-CO titles,
   * and a film shared with Milano would otherwise show in Italian).
   */
  titles: "tmdb" | "sala";
  quartieri: { label: string; lat: number; lng: number }[];
}

export const CITIES: City[] = [
  {
    id: "milano",
    name: "Milano",
    lat: 45.4642,
    lng: 9.19,
    tz: "Europe/Rome",
    tmdbLang: "it-IT",
    tmdbRegion: "IT",
    staleAfterHours: 26,
    titles: "tmdb",
    quartieri: [
      { label: "Duomo", lat: 45.4642, lng: 9.19 },
      { label: "Brera", lat: 45.4719, lng: 9.1879 },
      { label: "Porta Venezia", lat: 45.4744, lng: 9.2052 },
      { label: "Isola", lat: 45.4876, lng: 9.1897 },
      { label: "NoLo", lat: 45.4964, lng: 9.2186 },
      { label: "Città Studi", lat: 45.4783, lng: 9.2275 },
      { label: "Porta Romana", lat: 45.4513, lng: 9.2032 },
      { label: "Navigli", lat: 45.4522, lng: 9.1772 },
      { label: "Porta Genova / Tortona", lat: 45.4535, lng: 9.1665 },
      { label: "Sempione / Arco della Pace", lat: 45.4757, lng: 9.1725 },
      { label: "CityLife / Fiera", lat: 45.4775, lng: 9.1555 },
      { label: "Bicocca / Niguarda", lat: 45.5148, lng: 9.2113 },
      { label: "Lambrate", lat: 45.4846, lng: 9.2398 },
      { label: "Corvetto", lat: 45.4405, lng: 9.2229 },
    ],
  },
  {
    id: "roma",
    name: "Roma",
    lat: 41.8986,
    lng: 12.4769,
    tz: "Europe/Rome",
    tmdbLang: "it-IT",
    tmdbRegion: "IT",
    staleAfterHours: 26, // daily, like Milan: the movieplayer cinemas only list today
    titles: "tmdb",
    quartieri: [
      { label: "Centro storico", lat: 41.8986, lng: 12.4769 },
      { label: "Campo de' Fiori", lat: 41.8957, lng: 12.4722 },
      { label: "Trastevere", lat: 41.8894, lng: 12.47 },
      { label: "Testaccio", lat: 41.8766, lng: 12.4757 },
      { label: "Prati", lat: 41.9073, lng: 12.4614 },
      { label: "Monti", lat: 41.8947, lng: 12.493 },
      { label: "Esquilino / Termini", lat: 41.8955, lng: 12.501 },
      { label: "San Lorenzo", lat: 41.8976, lng: 12.515 },
      { label: "Pigneto", lat: 41.8885, lng: 12.5285 },
      { label: "Trieste / Salario", lat: 41.917, lng: 12.502 },
      { label: "Flaminio", lat: 41.926, lng: 12.472 },
      { label: "Ostiense / Garbatella", lat: 41.865, lng: 12.485 },
      { label: "San Giovanni", lat: 41.886, lng: 12.507 },
    ],
  },
  {
    id: "bologna",
    name: "Bologna",
    lat: 44.4938,
    lng: 11.3426,
    tz: "Europe/Rome",
    tmdbLang: "it-IT",
    tmdbRegion: "IT",
    staleAfterHours: 26,
    titles: "tmdb",
    quartieri: [
      { label: "Piazza Maggiore", lat: 44.4938, lng: 11.3426 },
      { label: "Università / Zamboni", lat: 44.4969, lng: 11.3524 },
      { label: "Santo Stefano", lat: 44.491, lng: 11.35 },
      { label: "Saragozza", lat: 44.4905, lng: 11.329 },
      { label: "Manifattura / Porto", lat: 44.501, lng: 11.336 },
      { label: "Stazione", lat: 44.5058, lng: 11.343 },
      { label: "Bolognina", lat: 44.511, lng: 11.345 },
      { label: "San Donato", lat: 44.504, lng: 11.37 },
      { label: "Murri / Fossolo", lat: 44.483, lng: 11.38 },
    ],
  },
  {
    id: "napoli",
    name: "Napoli",
    lat: 40.8518,
    lng: 14.2681,
    tz: "Europe/Rome",
    tmdbLang: "it-IT",
    tmdbRegion: "IT",
    staleAfterHours: 26,
    titles: "tmdb",
    quartieri: [
      { label: "Centro storico", lat: 40.85, lng: 14.258 },
      { label: "Toledo / Montesanto", lat: 40.846, lng: 14.249 },
      { label: "Plebiscito", lat: 40.8358, lng: 14.2486 },
      { label: "Chiaia", lat: 40.836, lng: 14.24 },
      { label: "Vomero", lat: 40.845, lng: 14.232 },
      { label: "Arenella", lat: 40.853, lng: 14.226 },
      { label: "Posillipo", lat: 40.815, lng: 14.215 },
      { label: "Fuorigrotta", lat: 40.827, lng: 14.195 },
      { label: "Garibaldi", lat: 40.853, lng: 14.272 },
    ],
  },
  {
    id: "torino",
    name: "Torino",
    lat: 45.0703,
    lng: 7.6869,
    tz: "Europe/Rome",
    tmdbLang: "it-IT",
    tmdbRegion: "IT",
    staleAfterHours: 26,
    titles: "tmdb",
    quartieri: [
      { label: "Centro / Piazza Castello", lat: 45.0712, lng: 7.6855 },
      { label: "Vanchiglia / Piazza Vittorio", lat: 45.0675, lng: 7.6965 },
      { label: "San Salvario", lat: 45.0565, lng: 7.6815 },
      { label: "Crocetta", lat: 45.0565, lng: 7.6665 },
      { label: "San Donato", lat: 45.0795, lng: 7.6665 },
      { label: "Cenisia / San Paolo", lat: 45.0655, lng: 7.6485 },
      { label: "Santa Rita", lat: 45.0465, lng: 7.6445 },
      { label: "Vanchiglietta", lat: 45.0725, lng: 7.7085 },
      { label: "Aurora / Porta Palazzo", lat: 45.0815, lng: 7.6855 },
      { label: "Lingotto", lat: 45.0335, lng: 7.6625 },
    ],
  },
  {
    id: "firenze",
    name: "Firenze",
    lat: 43.7696,
    lng: 11.2558,
    tz: "Europe/Rome",
    tmdbLang: "it-IT",
    tmdbRegion: "IT",
    staleAfterHours: 26,
    titles: "tmdb",
    quartieri: [
      { label: "Duomo / San Lorenzo", lat: 43.7731, lng: 11.2556 },
      { label: "Santa Croce", lat: 43.7686, lng: 11.2625 },
      { label: "Sant’Ambrogio", lat: 43.7705, lng: 11.2655 },
      { label: "Oltrarno", lat: 43.7655, lng: 11.2485 },
      { label: "San Marco / Libertà", lat: 43.7845, lng: 11.2595 },
      { label: "Campo di Marte", lat: 43.7795, lng: 11.2805 },
      { label: "Rifredi / Novoli", lat: 43.7935, lng: 11.2425 },
      { label: "Gavinana", lat: 43.7575, lng: 11.2745 },
    ],
  },
  {
    id: "venezia",
    name: "Venezia",
    lat: 45.4371,
    lng: 12.3326,
    tz: "Europe/Rome",
    tmdbLang: "it-IT",
    tmdbRegion: "IT",
    staleAfterHours: 26,
    titles: "tmdb",
    quartieri: [
      { label: "San Marco", lat: 45.4341, lng: 12.3388 },
      { label: "Cannaregio", lat: 45.4435, lng: 12.3318 },
      { label: "Castello", lat: 45.4355, lng: 12.3485 },
      { label: "Dorsoduro", lat: 45.4305, lng: 12.3265 },
      { label: "San Polo / Santa Croce", lat: 45.4385, lng: 12.3285 },
      { label: "Lido", lat: 45.4135, lng: 12.3685 },
      { label: "Mestre centro", lat: 45.4935, lng: 12.2425 },
      { label: "Marghera", lat: 45.4785, lng: 12.2285 },
    ],
  },
  {
    id: "verona",
    name: "Verona",
    lat: 45.4384,
    lng: 10.9916,
    tz: "Europe/Rome",
    tmdbLang: "it-IT",
    tmdbRegion: "IT",
    staleAfterHours: 26,
    titles: "tmdb",
    quartieri: [
      { label: "Centro storico", lat: 45.4386, lng: 10.9928 },
      { label: "San Zeno", lat: 45.4425, lng: 10.979 },
      { label: "Borgo Trento", lat: 45.452, lng: 10.987 },
      { label: "Veronetta", lat: 45.44, lng: 11.004 },
      { label: "Borgo Venezia", lat: 45.443, lng: 11.023 },
      { label: "Borgo Milano", lat: 45.44, lng: 10.962 },
      { label: "Golosine / Santa Lucia", lat: 45.423, lng: 10.97 },
      { label: "Borgo Roma", lat: 45.414, lng: 10.99 },
    ],
  },
  {
    id: "palermo",
    name: "Palermo",
    lat: 38.1157,
    lng: 13.3615,
    tz: "Europe/Rome",
    tmdbLang: "it-IT",
    tmdbRegion: "IT",
    staleAfterHours: 26,
    titles: "tmdb",
    quartieri: [
      { label: "Centro storico / Kalsa", lat: 38.1157, lng: 13.37 },
      { label: "Capo / Teatro Massimo", lat: 38.1197, lng: 13.357 },
      { label: "Politeama / Libertà", lat: 38.127, lng: 13.35 },
      { label: "Notarbartolo", lat: 38.133, lng: 13.344 },
      { label: "Matteotti / Piemonte", lat: 38.14, lng: 13.342 },
      { label: "Zisa", lat: 38.118, lng: 13.338 },
      { label: "Oreto / Stazione", lat: 38.105, lng: 13.36 },
      { label: "Strasburgo / Resuttana", lat: 38.152, lng: 13.33 },
    ],
  },
  {
    id: "bogota",
    name: "Bogotá",
    lat: 4.6097,
    lng: -74.0817,
    tz: "America/Bogota",
    tmdbLang: "es-CO",
    tmdbRegion: "CO",
    staleAfterHours: 8 * 24, // weekly scrape, on Thursdays
    titles: "sala",
    quartieri: [
      { label: "La Candelaria / Centro", lat: 4.5981, lng: -74.0758 },
      { label: "La Macarena / La Merced", lat: 4.6146, lng: -74.0663 },
      { label: "Teusaquillo", lat: 4.6346, lng: -74.0786 },
      { label: "Chapinero", lat: 4.6486, lng: -74.0628 },
      { label: "Zona G / Quinta Camacho", lat: 4.6587, lng: -74.0565 },
      { label: "Usaquén", lat: 4.6951, lng: -74.0308 },
      { label: "Cedritos", lat: 4.7225, lng: -74.0445 },
      { label: "Toberín / Santafé", lat: 4.7465, lng: -74.0462 },
    ],
  },
];

export const DEFAULT_CITY: CityId = "milano";

export const cityById = (id: string | null | undefined): City => CITIES.find((c) => c.id === id) ?? CITIES.find((c) => c.id === DEFAULT_CITY)!;

/** The city whose centre is within 50 km of a position, or null. */
export function cityNear(p: LatLng): City | null {
  const best = CITIES.map((c) => ({ c, km: distanceKm(p, c) })).sort((a, b) => a.km - b.km)[0];
  return best && best.km <= 50 ? best.c : null;
}

export const isCity = (v: unknown): v is CityId => CITIES.some((c) => c.id === v);
