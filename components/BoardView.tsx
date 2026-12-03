"use client";
import Link from "next/link";
import { Moon, SlidersHorizontal, Sun, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Board, BoardFilm, BoardScreening } from "@/lib/board";
import { distanceKm } from "@/lib/geo";
import { CITIES, type CityId } from "@/lib/cities";
import { savedId } from "@/lib/saved";
import { calendarUrl, cinemasInRadius, clock, defaultPlace, fmtKm, forYou, letterboxdUrl, ribbon, trailerUrl } from "@/lib/view";
import { isFilter, type Filter } from "@/lib/vetrina";
import { CATEGORY_LABEL, categories } from "@/lib/categories";
import { Logo } from "./Logo";
import { Wraps } from "./Wraps";
import { ReportForm } from "./ReportForm";
import { SavedButton, SavedDialog, SavedNote, SavedPanel } from "./Saved";
import { StaseraList, Star } from "./StaseraList";
import { TimeTag } from "./TimeTag";
import { useSaved } from "./useSaved";
import { usePlace } from "./usePlace";
import { useTheme } from "./useTheme";

type Tab = "perte" | "stasera" | "sala";
interface Item {
  f: BoardFilm;
  rows: BoardScreening[];
}

const TABS: [Tab, string][] = [
  ["perte", "Per te"],
  ["stasera", "Stasera"],
  ["sala", "Per sala"],
];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Poster({ f, eager }: { f: BoardFilm; eager?: boolean }) {
  return f.poster ? (
    // eslint-disable-next-line @next/next/no-img-element -- remote posters (TMDB / cinemas), no image optimizer on Workers free
    <img src={f.poster} alt="" loading={eager ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" draggable={false} />
  ) : (
    <span className="noposter" aria-hidden="true">
      {f.title}
    </span>
  );
}

function filmIdFromUrl(): number | null {
  const v = new URLSearchParams(window.location.search).get("film");
  const n = v ? Number(v) : NaN;
  return Number.isInteger(n) ? n : null;
}

const isTab = (v: string | null): v is Tab => v === "perte" || v === "stasera" || v === "sala";

/** The address keeps the view and the filter (?view=stasera&f=vo), so a reload or a shared link lands there. */
function urlWith(changes: Record<string, string | null>): string {
  const q = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(changes)) {
    if (v == null) q.delete(k);
    else q.set(k, v);
  }
  const s = q.toString();
  return s ? `/?${s}` : "/";
}

/** Desktop layout from 1024px (spec "Confetteria", Modifica 4). */
function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

export function BoardView({ board }: { board: Board }) {
  const city = board.city;
  const { dayKey, hhmm, weekday, dayNum, when, longDay } = useMemo(() => clock(city.tz), [city.tz]);
  const { place, setPlace, locate, asking, denied, outside, switchCity } = usePlace(city);
  const [tab, setTabState] = useState<Tab>("perte");
  const [filter, setFilterState] = useState<Filter>("tutti");
  const [savedOpen, setSavedOpen] = useState(false);
  const wide = useWide();
  const { ids: savedIds } = useSaved();
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const v = q.get("view"), f = q.get("f");
    if (isTab(v)) setTabState(v);
    if (isFilter(f)) setFilterState(f);
  }, []);
  const setTab = useCallback((t: Tab) => {
    setTabState(t);
    window.history.replaceState(window.history.state, "", urlWith({ view: t === "perte" ? null : t, f: t === "stasera" ? new URLSearchParams(window.location.search).get("f") : null }));
  }, []);
  const setFilter = useCallback((f: Filter) => {
    setFilterState(f);
    window.history.replaceState(window.history.state, "", urlWith({ f: f === "tutti" ? null : f }));
  }, []);
  const [idx, setIdx] = useState(2);
  const [openId, setOpenId] = useState<number | null>(null);
  const [sel, setSel] = useState(0);
  const [settings, setSettings] = useState(false);
  const { theme, pref, setPref, toggle } = useTheme();
  const [now, setNow] = useState(() => new Date(board.generatedAt));
  const pushed = useRef(false);

  useEffect(() => {
    setNow(new Date());
    document.body.classList.add("screen");
    return () => document.body.classList.remove("screen");
  }, []);

  const cinemaName = useCallback((id: string) => board.cinemas.find((c) => c.id === id)?.name ?? id, [board.cinemas]);
  const halls = useMemo(() => cinemasInRadius(board.cinemas, place), [board.cinemas, place]);
  const near = useMemo(() => new Set<string>(halls.map((c) => c.id)), [halls]);
  const kmOf = useCallback((id: string) => halls.find((h) => h.id === id)?.km, [halls]);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => dayKey(new Date(now.getTime() + i * 86_400_000))), [now, dayKey]);
  const [hall, setHall] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  // late in the evening "oggi" is over: start from the first day that still has something in the radius
  const firstBusyDay = useMemo(
    () => days.find((k) => board.films.some((f) => f.screenings.some((r) => near.has(r.cinemaId) && dayKey(r.startsAt) === k && new Date(r.startsAt) > now))) ?? days[0],
    [days, board.films, near, now, dayKey],
  );
  // halls with something on the chosen day; the default is the nearest of those
  const busy = useMemo(() => {
    const s = new Set<string>();
    for (const f of board.films) for (const r of f.screenings) if (dayKey(r.startsAt) === (day ?? firstBusyDay) && new Date(r.startsAt) > now) s.add(r.cinemaId);
    return s;
  }, [board.films, day, firstBusyDay, now, dayKey]);
  const selHall = hall && near.has(hall) ? hall : (halls.find((h) => busy.has(h.id))?.id ?? halls[0]?.id ?? null);
  const selDay = day ?? firstBusyDay;
  // a hall with nothing ahead at all: its source has not published the new programme yet (not "closed today")
  const unpublished = useMemo(() => {
    const c = board.cinemas.find((x) => x.id === selHall);
    if (!c || c.todayOnly) return null;
    return board.films.some((f) => f.screenings.some((r) => r.cinemaId === c.id && new Date(r.startsAt) > now)) ? null : c;
  }, [board.cinemas, board.films, selHall, now]);
  const month = useMemo(() => new Intl.DateTimeFormat("it-IT", { timeZone: city.tz, month: "long" }).format(now), [city.tz, now]);

  const list: Item[] = useMemo(() => {
    if (tab === "sala") {
      return board.films
        .map((f) => ({ f, rows: f.screenings.filter((s) => s.cinemaId === selHall && dayKey(s.startsAt) === selDay && new Date(s.startsAt) > now) }))
        .filter((x) => x.rows.length)
        .sort((a, b) => a.rows[0].startsAt.localeCompare(b.rows[0].startsAt));
    }
    if (tab === "stasera") return []; // Stasera is the shop window list, not the carousel
    const ranked = forYou(board.films, board.cinemas, place, now); // every film: near ones first (TODO di Simone, 3 dic)
    // symmetric composition: the best film in the middle, the runners-up on both sides
    return ranked.length >= 3 ? [ranked[2], ranked[1], ranked[0], ...ranked.slice(3)] : ranked;
  }, [tab, board.films, board.cinemas, place, now, selHall, selDay, dayKey]);

  const startIdx = tab !== "sala" && list.length >= 3 ? 2 : 0;
  useEffect(() => setIdx(startIdx), [startIdx, tab, place.lat, place.lng, place.radiusKm, selHall, selDay]);
  const safeIdx = Math.min(idx, Math.max(0, list.length - 1));
  const cur = list[safeIdx];
  /**
   * Desktop keeps the carousel visible beside the open sheet: moving it there shows the new middle film
   * in the sheet (replaceState: scrolling is not a new page in the history). On phones the sheet covers it.
   */
  const followRef = useRef({ open: false, wide: false, list: [] as Item[] });
  const goTo = useCallback((i: number) => {
    const { open: isOpen, wide: isWide, list: l } = followRef.current;
    const n = Math.max(0, Math.min(l.length - 1, i));
    setIdx(n);
    const f = l[n]?.f;
    if (isOpen && isWide && f) {
      setOpenId(f.id);
      setSel(0);
      window.history.replaceState(window.history.state, "", urlWith({ film: String(f.id) }));
    }
  }, []);
  const move = useCallback((d: number) => goTo(safeIdxRef.current + d), [goTo]);
  const safeIdxRef = useRef(0);

  // ---- panel: open/close mirrored in the URL (?film=id), so mails and shared links land on it
  const openFilm = useMemo(() => (openId == null ? null : (board.films.find((f) => f.id === openId) ?? null)), [openId, board.films]);
  // the poster's box when it is opened: the sheet grows out of it (phones; desktop slides in beside the carousel)
  const growFrom = useRef<DOMRect | null>(null);
  const open = useCallback((f: BoardFilm) => {
    growFrom.current = document.querySelector('[data-testid="cover-active"]')?.getBoundingClientRect() ?? null;
    setOpenId(f.id);
    setSel(0);
    if (filmIdFromUrl() !== f.id) {
      window.history.pushState({ film: f.id }, "", urlWith({ film: String(f.id) }));
      pushed.current = true;
    }
  }, []);
  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, "", urlWith({ film: null }));
      setOpenId(null);
    }
  }, []);
  useEffect(() => {
    const sync = () => setOpenId(filmIdFromUrl());
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  useEffect(() => {
    if (openId == null) return;
    const i = list.findIndex((x) => x.f.id === openId);
    if (i >= 0) setIdx(i);
  }, [openId, list]);

  followRef.current = { open: openId != null, wide, list };
  safeIdxRef.current = safeIdx;

  const panelEl = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = panelEl.current;
    const from = growFrom.current;
    growFrom.current = null;
    if (!el || !from || wide || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = el.getBoundingClientRect();
    const sx = from.width / to.width, sy = from.height / to.height;
    el.animate(
      [
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${sx}, ${sy})`, opacity: 0.2, borderRadius: "4px" },
        { opacity: 1, offset: 0.35 },
        { transform: "none", opacity: 1, borderRadius: "14px" },
      ],
      { duration: 380, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
  }, [openId, wide]);

  const panelRows = useMemo(() => {
    if (!openFilm) return [];
    return openFilm.screenings
      .filter((s) => new Date(s.startsAt) > now)
      .map((s) => {
        const c = board.cinemas.find((x) => x.id === s.cinemaId)!;
        return { s, c, km: distanceKm(place, c) };
      })
      .sort(
        (a, b) =>
          Number(b.c.id === (tab === "sala" ? selHall : "")) - Number(a.c.id === (tab === "sala" ? selHall : "")) ||
          Number(a.km > place.radiusKm) - Number(b.km > place.radiusKm) ||
          a.s.startsAt.localeCompare(b.s.startsAt),
      );
  }, [openFilm, board.cinemas, place, now, tab, selHall]);

  // the sheet reads like a timetable: one heading per day, rows keep their flat index for the keyboard
  const panelGroups = useMemo(() => {
    const out: { day: string; key: string; label: string; rows: ((typeof panelRows)[number] & { i: number })[] }[] = [];
    panelRows.forEach((r, i) => {
      const day = dayKey(r.s.startsAt);
      const last = out[out.length - 1];
      // rows are sorted by distance first, so a day can come back after a farther cinema: a new heading, new key
      if (last?.day === day) last.rows.push({ ...r, i });
      else out.push({ day, key: `${day}-${out.length}`, label: `${cap(longDay(r.s.startsAt))} ${dayNum(r.s.startsAt)}`, rows: [{ ...r, i }] });
    });
    return out;
  }, [panelRows, dayKey, longDay, dayNum]);

  // ---- keyboard: arrows, Enter, Esc
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (settings) {
        if (e.key === "Escape") setSettings(false);
        return;
      }
      if (savedOpen) return; // the dialog handles its own keys
      if (openFilm) {
        if (wide && tab !== "stasera" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        } else if (e.key === "Escape" || e.key === "ArrowLeft") {
          e.preventDefault();
          close();
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          setSel((s) => Math.min(panelRows.length - 1, s + 1));
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setSel((s) => Math.max(0, s - 1));
        }
        return;
      }
      if (e.key === "ArrowRight") move(1);
      else if (e.key === "ArrowLeft") move(-1);
      else if (e.key === "Enter" && cur && document.activeElement === document.body) open(cur.f);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openFilm, panelRows.length, close, move, open, cur, settings, savedOpen, wide, tab]);

  useEffect(() => {
    document.querySelector(`[data-row="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  // ---- swipe and wheel on the flow, swipe down on the panel header
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const wheel = useRef({ acc: 0, t: 0 });
  const onWheel = (e: React.WheelEvent) => {
    if (openFilm && !wide) return;
    const w = wheel.current;
    w.acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const t = performance.now();
    if (Math.abs(w.acc) > 40 && t - w.t > 180) {
      move(w.acc > 0 ? 1 : -1);
      w.acc = 0;
      w.t = t;
    }
  };

  /** The logo takes you back to the start: Per te, nothing open, no filter (the city stays). */
  const home = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      const el = e.currentTarget;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        el.animate([{ transform: "scale(1)" }, { transform: "scale(0.92)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
      pushed.current = false;
      setOpenId(null);
      setSettings(false);
      setSavedOpen(false);
      setTabState("perte");
      setFilterState("tutti");
      setIdx(2);
      window.history.replaceState(null, "", urlWith({ film: null, view: null, f: null }));
    },
    [],
  );
  const urgency = cur ? ribbon(cur.rows, now, city.tz) : null;
  const first = cur?.rows[0];
  // watchlist ids arrive with the board for a signed-in user with Letterboxd (step 3); empty otherwise
  const watch = useMemo(() => new Set<number>(board.watch ?? []), [board.watch]);
  const inWatch = useCallback((f: BoardFilm) => f.tmdbId != null && watch.has(f.tmdbId), [watch]);
  // what the labels do not already say: an event that is not a restoration, a first release
  const notes = (f: BoardFilm) =>
    [
      !f.tags.includes("restauro") && f.screenings.some((s) => s.special) && "evento",
      f.tags.includes("prima-visione") && "prima visione",
    ].filter(Boolean) as string[];

  return (
    <div className="ipod">
      {board.freshness.banner && (
        <p className="stale" role="status">
          {board.freshness.banner}
        </p>
      )}

      <main className="stage" data-open={openFilm ? "true" : "false"} data-tab={tab}>
        <h1 className="sr">Bijoux, cinema d&apos;essai a {city.name}</h1>
        <Link href="/" className="home-logo logo-link" onClick={home} aria-label="Bijoux, torna all'inizio">
          <Logo width={150} />
        </Link>
        {tab === "sala" && !openFilm && (
          <div className="picker">
            <div className="halls" role="radiogroup" aria-label="Sala">
              {halls.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  role="radio"
                  aria-checked={h.id === selHall}
                  data-hall={h.id}
                  data-empty={!busy.has(h.id)}
                  ref={(el) => {
                    // only if it is out of sight: the row keeps starting on the 20px line, under the days
                    if (el && h.id === selHall) el.scrollIntoView({ block: "nearest", inline: "nearest" });
                  }}
                  onClick={() => setHall(h.id)}
                >
                  {h.name.replace(/^Cin(ema|eteca) /, "")}
                  <small>{fmtKm(h.km)}</small>
                </button>
              ))}
            </div>
            <div className="days" role="radiogroup" aria-label="Giorno">
              {days.map((k, i) => {
                const d = new Date(`${k}T12:00:00Z`);
                return (
                  <button key={k} type="button" role="radio" aria-checked={k === selDay} onClick={() => setDay(k)}>
                    <small>{i === 0 ? "oggi" : weekday(d)}</small>
                    {dayNum(d)}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {tab === "stasera" && !openFilm ? (
          <div className="stasera-cols">
            <StaseraList
              films={board.films}
              cinemas={board.cinemas}
              kmOf={kmOf}
              now={now}
              tz={city.tz}
              inWatch={inWatch}
              hasWatch={watch.size > 0}
              filter={filter}
              setFilter={setFilter}
              onOpen={open}
            />
            {wide && <SavedPanel tz={city.tz} inline />}
          </div>
        ) : list.length === 0 && !openFilm ? (
          <p className="empty">
            {halls.length === 0
              ? "Nessuna sala d'essai in questo raggio: allargalo dalle impostazioni."
              : tab === "sala" && unpublished
                ? `${unpublished.called} non ha ancora pubblicato il programma di ${month}`
                : tab === "sala"
                ? "Nessuna proiezione in questa sala, in questo giorno."
                : "Niente in programma qui, per ora."}
          </p>
        ) : (
          <section
            className="flow"
            aria-roledescription="carosello"
            aria-label={TABS.find(([k]) => k === tab)![1]}
            onWheel={onWheel}
            onPointerDown={(e) => (drag.current = { x: e.clientX, y: e.clientY, moved: false })}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || (openFilm && !wide)) return;
              if (Math.abs(e.clientX - d.x) > 40) {
                move(e.clientX < d.x ? 1 : -1);
                drag.current = { x: e.clientX, y: e.clientY, moved: true };
              }
            }}
            onPointerUp={() => setTimeout(() => (drag.current = null), 0)}
            onPointerCancel={() => (drag.current = null)}
            onPointerLeave={() => (drag.current = null)}
          >
            {list.map(({ f }, i) => {
              const d = i - safeIdx;
              const pos = Math.abs(d) <= 2 ? String(d) : "hidden";
              return (
                <button
                  key={f.id}
                  type="button"
                  className="cov"
                  data-pos={pos}
                  data-testid={d === 0 ? "cover-active" : undefined}
                  tabIndex={pos === "hidden" || (openFilm && !wide) ? -1 : 0}
                  aria-hidden={pos === "hidden"}
                  aria-label={`${d === 0 ? "Apri gli orari di" : "Mostra"} ${f.title}${inWatch(f) ? ", in watchlist" : ""}${categories(f, false)
                    .filter((c) => c !== "watchlist")
                    .map((c) => `, ${CATEGORY_LABEL[c]}`)
                    .join("")}`}
                  onClick={() => {
                    if (drag.current?.moved) return;
                    if (d === 0) open(f);
                    else goTo(i);
                  }}
                >
                  <Poster f={f} eager={Math.abs(d) <= 2} />
                  {(() => {
                    // VHS-rental stickers on the cover (TODO di Simone, 3 dic): the category is the word, one colour for all
                    const st = categories(f, false).filter((c) => c !== "watchlist");
                    return st.length ? (
                      <span className="stickers" aria-hidden="true">
                        {st.map((c) => (
                          <span key={c} className="sticker">
                            {CATEGORY_LABEL[c]}
                          </span>
                        ))}
                      </span>
                    ) : null;
                  })()}
                  {inWatch(f) && (
                    <span className="seal-lg" aria-hidden="true">
                      <Star size={20} />
                    </span>
                  )}
                </button>
              );
            })}
          </section>
        )}

        {openFilm && (
          <section ref={panelEl} className="panel" aria-label={`Orari di ${openFilm.title}`} data-testid="panel">
            <div
              className="ph"
              onPointerDown={(e) => (drag.current = { x: e.clientX, y: e.clientY, moved: false })}
              onPointerUp={(e) => {
                if (drag.current && e.clientY - drag.current.y > 60) close();
                drag.current = null;
              }}
            >
              <div>
                <h2 className="disp">{openFilm.title}</h2>
                {openFilm.subtitle && <p className="t2">{openFilm.subtitle}</p>}
                <p className="meta">{[openFilm.director, openFilm.year, openFilm.runtime ? `${openFilm.runtime}′` : null, ...notes(openFilm)].filter(Boolean).join(", ")}</p>
                <Wraps cats={categories(openFilm, inWatch(openFilm))} />
                <p className="links">
                  <a href={trailerUrl(openFilm)} target="_blank" rel="noopener">
                    Trailer
                  </a>
                  <a href={letterboxdUrl(openFilm)} target="_blank" rel="noopener">
                    Letterboxd
                  </a>
                </p>
              </div>
              <button type="button" className="icon close" onClick={close} aria-label="Chiudi">
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>
            {panelRows.length === 0 ? (
              <p className="empty">Nessuna proiezione in programma.</p>
            ) : (
              // a plain list, not a listbox: each row holds links, and an option may not
              <div className="rows" role="region" aria-label="Proiezioni" tabIndex={0}>
                {panelGroups.map((g) => (
                  <section key={g.key} aria-labelledby={`day-${g.key}`}>
                    <h3 className="day" id={`day-${g.key}`}>
                      {g.label}
                    </h3>
                    <ul>
                      {g.rows.map(({ s, c, km, i }) => (
                        <li
                          key={`${c.id}-${s.startsAt}`}
                          className="row"
                          aria-current={i === sel ? "true" : undefined}
                          data-row={i}
                          data-testid="row"
                          onClick={() => setSel(i)}
                        >
                          <TimeTag
                            item={{ id: savedId(openFilm.id, c.id, s.startsAt), filmId: openFilm.id, title: openFilm.title, start: s.startsAt, durationMin: openFilm.runtime, cinemaId: c.id, cinema: c.name, tickets: s.url ?? c.url }}
                            time={hhmm(s.startsAt)}
                            saved={savedIds.has(savedId(openFilm.id, c.id, s.startsAt))}
                            label={`${openFilm.title}, ${hhmm(s.startsAt)}, ${c.name.replace(/^Cin(ema|eteca) /, "")}`}
                          />
                          <span className="c">
                            {c.name} <small>{[fmtKm(km), s.vo && "VO"].filter(Boolean).join(", ")}</small>
                          </span>
                          <span className="a">
                            <a href={calendarUrl(openFilm, s, c.name)} target="_blank" rel="noopener" aria-label={`Aggiungi al calendario: ${c.name}, ${when(s.startsAt)}`}>
                              Calendario
                            </a>
                            <a href={s.url ?? c.url} target="_blank" rel="noopener">
                              Biglietti
                            </a>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </section>
        )}

        {cur && !openFilm && (
          <div className="info">
            <h2 className="t disp">
              <button type="button" onClick={() => open(cur.f)}>
                {cur.f.title}
              </button>
            </h2>
            {cur.f.subtitle && <p className="t2">{cur.f.subtitle}</p>}
            {(cur.f.director || cur.f.year) && <p className="meta">{[cur.f.director, cur.f.year].filter(Boolean).join(", ")}</p>}
            {tab === "sala" && first ? (
              <p className="next times">
                {cur.rows.map((r) => {
                  const hallName = cinemaName(r.cinemaId);
                  const id = savedId(cur.f.id, r.cinemaId, r.startsAt);
                  return (
                    <TimeTag
                      key={r.startsAt}
                      item={{ id, filmId: cur.f.id, title: cur.f.title, start: r.startsAt, durationMin: cur.f.runtime, cinemaId: r.cinemaId, cinema: hallName, tickets: r.url ?? board.cinemas.find((x) => x.id === r.cinemaId)?.url ?? null }}
                      time={hhmm(r.startsAt)}
                      saved={savedIds.has(id)}
                      label={`${cur.f.title}, ${hhmm(r.startsAt)}, ${hallName.replace(/^Cin(ema|eteca) /, "")}`}
                    />
                  );
                })}
              </p>
            ) : first && (
              <p className={`next${urgency?.startsWith("ultima") || urgency === "solo oggi" ? " urgent" : ""}`}>
                {/* one evening left: the line itself is the warning; several: say how many first */}
                {urgency?.startsWith("ultime") && <span className="urgent">{cap(urgency)}. </span>}
                {urgency?.startsWith("ultima") ? "Ultima: " : urgency === "solo oggi" ? "Solo oggi: " : ""}
                {urgency?.startsWith("ultima") || urgency === "solo oggi" ? longDay(first.startsAt) : cap(longDay(first.startsAt))}{" "}
                {hhmm(first.startsAt)}, {cinemaName(first.cinemaId).replace(/^Cin(ema|eteca) /, "")}
              </p>
            )}
          </div>
        )}
      </main>

      <nav className="bar" aria-label="Viste">
        <div className="bar-row">
          <Link href="/" className="bar-logo logo-link" onClick={home} aria-label="Bijoux, torna all'inizio">
            <Logo width={150} />
          </Link>
          <div className="views" role="tablist" aria-label="Viste">
            {TABS.map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                data-text={label}
                onClick={() => {
                  if (openFilm) close();
                  setTab(k);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="bar-tools">
            <SavedButton onOpen={() => setSavedOpen(true)} />
            <button type="button" className="icon" onClick={toggle} aria-label="Tema scuro" aria-pressed={theme === "dark"}>
              {theme === "dark" ? <Sun size={20} strokeWidth={1.5} /> : <Moon size={20} strokeWidth={1.5} />}
            </button>
            <button type="button" className="icon" onClick={() => setSettings(true)} aria-label="Impostazioni: posizione e raggio" aria-haspopup="dialog">
              <SlidersHorizontal size={20} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </nav>

      <SavedNote tz={city.tz} />
      {savedOpen && <SavedDialog tz={city.tz} onClose={() => setSavedOpen(false)} />}

      {settings && (
        <div className="sheet-scrim" onClick={() => setSettings(false)}>
          <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="settings-h" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <Logo width={132} className="sheet-logo" />
              <button type="button" className="icon sheet-x" onClick={() => setSettings(false)} aria-label="Chiudi le impostazioni">
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>
            <h2 id="settings-h" className="sr">
              Impostazioni
            </h2>
            <label htmlFor="citta">Città</label>
            <select id="citta" value={city.id} onChange={(e) => switchCity(e.target.value as CityId)}>
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <label htmlFor="quartiere">Da dove parti</label>
            <select
              id="quartiere"
              value={place.precise ? "" : place.label}
              onChange={(e) => {
                const whole = defaultPlace(city);
                if (e.target.value === whole.label) return setPlace(whole);
                const q = city.quartieri.find((x) => x.label === e.target.value);
                if (q) setPlace({ ...q, radiusKm: place.radiusKm >= whole.radiusKm ? 5 : place.radiusKm, precise: false });
              }}
            >
              <option value="" disabled>
                La tua posizione
              </option>
              <option>{defaultPlace(city).label}</option>
              {city.quartieri.map((q) => (
                <option key={q.label}>{q.label}</option>
              ))}
            </select>
            <button type="button" className="textbtn" onClick={() => locate(place.radiusKm)}>
              {asking ? "Cerco la posizione…" : "Usa la mia posizione"}
            </button>
            {denied && <p className="hint">Posizione non disponibile: scegli un quartiere.</p>}
            {outside && <p className="hint">Sei fuori dalle città di Bijoux: scegli una città e un quartiere.</p>}
            <label htmlFor="raggio">Quanto lontano</label>
            <select id="raggio" value={place.radiusKm} onChange={(e) => setPlace({ ...place, radiusKm: Number(e.target.value) })}>
              {[2, 3, 5, 8, 12, 20, 40].map((k) => (
                <option key={k} value={k}>
                  {k === 40 ? "Tutta la città" : `Entro ${k} km`} ({cinemasInRadius(board.cinemas, { ...place, radiusKm: k }).length} sale)
                </option>
              ))}
            </select>
            <p className="sheet-label" id="tema-l">
              Tema
            </p>
            <div className="seg" role="radiogroup" aria-labelledby="tema-l">
              {(
                [
                  ["system", "Automatico"],
                  ["light", "Chiaro"],
                  ["dark", "Scuro"],
                ] as const
              ).map(([k, label]) => (
                <button key={k} type="button" role="radio" aria-checked={pref === k} onClick={() => setPref(k)}>
                  {label}
                </button>
              ))}
            </div>
            <nav className="sheet-links" aria-label="Account e aiuto">
              <Link href="/account">Account e Letterboxd</Link>
              <ReportForm
                context={{
                  city: city.name,
                  film: openFilm?.title ?? cur?.f.title,
                  view: TABS.find(([k]) => k === tab)?.[1],
                  theme: pref === "system" ? `automatico (${theme})` : theme,
                  viewport: typeof window === "undefined" ? undefined : `${window.innerWidth}×${window.innerHeight}`,
                  page: typeof window === "undefined" ? undefined : window.location.pathname + window.location.search,
                }}
              />
            </nav>
            <p className="sheet-foot">
              <Link href="/privacy">Privacy</Link>
              <span>{cap(board.freshness.label)}</span>
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
