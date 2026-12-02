import { useMemo } from "react";
import type { BoardFilm } from "@/lib/board";
import { categories } from "@/lib/categories";
import { savedId, type SavedItem } from "@/lib/saved";
import { clock, fmtKm } from "@/lib/view";
import { BAND_LABEL, FILTERS, applyFilter, band, vetrina, type Filter } from "@/lib/vetrina";
import { TimeTag } from "./TimeTag";
import { useSaved } from "./useSaved";
import { Wraps } from "./Wraps";

const short = (name: string) => name.replace(/^Cin(ema|eteca) /, "");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function Star({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="#2b0d02" />
    </svg>
  );
}

/** "Stasera": the shop window. One row per screening, by time, under sticky time-of-day headings. */
export function StaseraList({
  films,
  cinemas,
  kmOf,
  now,
  tz,
  inWatch,
  hasWatch,
  filter,
  setFilter,
  onOpen,
}: {
  films: BoardFilm[];
  cinemas: { id: string; name: string; url: string }[];
  kmOf: (id: string) => number | undefined;
  now: Date;
  tz: string;
  inWatch: (f: BoardFilm) => boolean;
  hasWatch: boolean;
  filter: Filter;
  setFilter: (f: Filter) => void;
  onOpen: (f: BoardFilm) => void;
}) {
  const k = useMemo(() => clock(tz), [tz]);
  const { ids } = useSaved();
  const win = useMemo(() => vetrina(films, kmOf, now, tz, inWatch), [films, kmOf, now, tz, inWatch]);
  const shown = useMemo(() => applyFilter(win.slots, filter), [win.slots, filter]);
  const groups = useMemo(() => {
    const out: { band: keyof typeof BAND_LABEL; slots: typeof shown }[] = [];
    for (const x of shown) {
      const b = band(k.hhmm(x.s.startsAt));
      if (out[out.length - 1]?.band === b) out[out.length - 1].slots.push(x);
      else out.push({ band: b, slots: [x] });
    }
    return out;
  }, [shown, k]);
  const name = (id: string) => cinemas.find((c) => c.id === id)?.name ?? id;
  const dayTitle = win.tomorrow ? `Domani, ${k.longDay(`${win.day}T12:00:00Z`)} ${k.dayNum(`${win.day}T12:00:00Z`)}` : null;

  return (
    <div className="vetrina-wrap">
      <div className="chips" role="group" aria-label="Filtri">
        {FILTERS.filter(([f]) => f !== "watchlist" || hasWatch).map(([f, label]) => (
          <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {label}
          </button>
        ))}
      </div>
      <div className="vetrina" role="region" aria-label={dayTitle ?? "Stasera"} tabIndex={0}>
        {dayTitle && <p className="vetrina-day">{dayTitle}</p>}
        {groups.length === 0 ? (
          <p className="empty vetrina-empty">Vetrina vuota stasera</p>
        ) : (
          groups.map((g) => (
            <section key={g.band} aria-labelledby={`band-${g.band}`}>
              <h2 className="band" id={`band-${g.band}`}>
                {BAND_LABEL[g.band]}
              </h2>
              <ul>
                {g.slots.map(({ f, s, km, watch }) => {
                  const hall = name(s.cinemaId);
                  const id = savedId(f.id, s.cinemaId, s.startsAt);
                  const item: SavedItem = { id, filmId: f.id, title: f.title, start: s.startsAt, durationMin: f.runtime, cinemaId: s.cinemaId, cinema: hall, tickets: s.url ?? cinemas.find((c) => c.id === s.cinemaId)?.url ?? null };
                  const time = k.hhmm(s.startsAt);
                  return (
                    <li key={id} className="vrow" onClick={() => onOpen(f)} data-testid="vrow">
                      <TimeTag item={item} time={time} saved={ids.has(id)} label={`${f.title}, ${time}, ${short(hall)}`} />
                      <div className="vrow-main">
                        <button type="button" className="vrow-title" onClick={(e) => {
                            e.stopPropagation();
                            onOpen(f);
                          }} aria-label={`${f.title}${watch ? ", in watchlist" : ""}: apri gli orari`}>
                          {f.title}
                        </button>
                        <p className="vrow-where">
                          {short(hall)}, {fmtKm(km)}
                        </p>
                        <Wraps cats={categories(f, watch, s)} />
                      </div>
                      <span className="vthumb" aria-hidden="true" style={f.poster ? { backgroundImage: `url(${f.poster.replace("/w500/", "/w185/")})` } : undefined}>
                        {!f.poster && cap(f.title).charAt(0)}
                        {watch && (
                          <span className="seal-sm">
                            <Star size={12} />
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
