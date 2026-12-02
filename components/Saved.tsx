import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { buildIcs, endOf, overlaps, type SavedItem } from "@/lib/saved";
import { clock } from "@/lib/view";
import { TimeTag } from "./TimeTag";
import { savedStore, useSaved } from "./useSaved";

const short = (name: string) => name.replace(/^Cin(ema|eteca) /, "").replace(" Palazzo del Cinema", "");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const SITE = "https://bijouxfilms.com";

/** The kraft bag (the word never shows: the picture says it). Flaps and seal are separate for the closing. */
export function BagArt({ size = 48, closing }: { size?: number; closing?: string }) {
  return (
    <svg className="bag-art" data-phase={closing} width={size} height={(size * 64) / 56} viewBox="0 0 56 64" aria-hidden="true">
      <path d="M6 14h44l4 46a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#c9a27a" />
      {/* the open mouth, seen only while it closes */}
      <path className="opening" d="M6 14h44l-1 12H7z" fill="#4a2c18" />
      <path className="flap f1" d="M5 14h46l-2 9H7z" fill="#b48a62" />
      <path className="flap f2" d="M7 23h42l-1.5 6H8.5z" fill="#a37a53" />
      <path d="M14 14c0-12 28-12 28 0" fill="none" stroke="#8a6440" strokeWidth="3" strokeLinecap="round" />
      <g className="seal">
        <circle cx="28" cy="38" r="8" fill="#8f1d14" />
        <circle cx="28" cy="38" r="4.5" fill="none" stroke="#c04436" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/** The icon with the count; above the bar on phones, in the top bar on desktop. Shown only with something in it. */
export function SavedButton({ onOpen }: { onOpen: () => void }) {
  const { items } = useSaved();
  const n = items.length;
  return (
    <>
      <span className="sr" aria-live="polite">
        {n ? `${n} ${n === 1 ? "proiezione salvata" : "proiezioni salvate"}` : ""}
      </span>
      {n > 0 && (
        <button type="button" id="saved-bag" className="saved-btn" onClick={onOpen} aria-haspopup="dialog" aria-label={`Salvati: ${n} ${n === 1 ? "proiezione" : "proiezioni"}`}>
          <BagArt size={48} />
          <span className="count" aria-hidden="true">
            {n}
          </span>
        </button>
      )}
    </>
  );
}

/** "Fjord 20:00 salvato", with Annulla, for 4 seconds. */
export function SavedNote({ tz }: { tz: string }) {
  const { note } = useSaved();
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => savedStore.dismissNote(), 4000);
    return () => clearTimeout(t);
  }, [note]);
  if (!note) return null;
  return (
    <div className="saved-note" role="status">
      <span>
        {note.title} {clock(tz).hhmm(note.start)} salvato
      </span>
      <button type="button" onClick={() => savedStore.remove(note.id)}>
        Annulla
      </button>
    </div>
  );
}

type Phase = "idle" | "gather" | "fold1" | "fold2" | "seal" | "leave" | "done";

/** The list, grouped by day, overlaps marked; "Aggiungi al calendario" closes the bag and downloads one .ics. */
export function SavedPanel({ tz, onClose, inline }: { tz: string; onClose?: () => void; inline?: boolean }) {
  const { items } = useSaved();
  const k = useMemo(() => clock(tz), [tz]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [exported, setExported] = useState(0);
  const sorted = useMemo(() => [...items].sort((a, b) => a.start.localeCompare(b.start)), [items]);
  const clash = useMemo(() => overlaps(items), [items]);
  const days = useMemo(() => {
    const out: { day: string; items: SavedItem[] }[] = [];
    for (const it of sorted) {
      const d = k.dayKey(it.start);
      if (out[out.length - 1]?.day === d) out[out.length - 1].items.push(it);
      else out.push({ day: d, items: [it] });
    }
    return out;
  }, [sorted, k]);
  const today = k.dayKey(new Date());

  const download = (list: SavedItem[]) => {
    const blob = new Blob([buildIcs(list, SITE)], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "bijoux.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const close = () => {
    const list = sorted;
    if (!list.length) return;
    const finish = () => {
      download(list);
      setExported(list.length);
      setPhase("done");
    };
    if (reduced()) {
      setPhase("seal"); // fade only, the seal already in place
      setTimeout(finish, 200);
      return;
    }
    // ~1.1 s: rows gather, two folds, the seal drops, the bag leaves; then the download
    const steps: [Phase, number][] = [["gather", 0], ["fold1", 200], ["fold2", 450], ["seal", 700], ["leave", 900]];
    for (const [p, t] of steps) setTimeout(() => setPhase(p), t);
    setTimeout(finish, 1100);
  };

  if (phase === "done") {
    return (
      <div className="saved-done">
        <BagArt size={72} closing="sealed" />
        <p className="saved-done-msg">
          {exported} {exported === 1 ? "proiezione" : "proiezioni"} nel calendario
        </p>
        <div className="saved-done-acts">
          <button type="button" className="btn ghost" onClick={() => {
              savedStore.clear();
              setPhase("idle");
              onClose?.();
            }}>
            Svuota
          </button>
          <button type="button" className="btn" onClick={() => {
              setPhase("idle");
              onClose?.();
            }}>
            Tieni
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`saved-panel${inline ? " inline" : ""}`} data-phase={phase}>
      <div className="saved-head">
        <div>
          <h2 id="saved-h" className="disp">
            Salvati
          </h2>
          <p className="saved-count">
            {items.length} {items.length === 1 ? "proiezione" : "proiezioni"}
          </p>
        </div>
        {onClose && (
          <button type="button" className="icon" onClick={onClose} aria-label="Chiudi i salvati">
            <X size={20} strokeWidth={1.5} />
          </button>
        )}
      </div>
      {phase !== "idle" && (
        <div className="saved-closing" aria-hidden="true">
          <BagArt size={96} closing={phase} />
        </div>
      )}
      <div className="saved-list">
        {days.map((g) => (
          <section key={g.day} aria-labelledby={`sd-${g.day}`}>
            <h3 className="day" id={`sd-${g.day}`}>
              {g.day === today ? `Oggi, ${k.longDay(g.items[0].start)} ${k.dayNum(g.items[0].start)}` : `${cap(k.longDay(g.items[0].start))} ${k.dayNum(g.items[0].start)}`}
            </h3>
            <ul>
              {g.items.map((it) => {
                const c = clash.get(it.id);
                const time = k.hhmm(it.start);
                return (
                  <li key={it.id} className={`srow${c ? " clash" : ""}`}>
                    <TimeTag item={it} time={time} hall={short(it.cinema)} saved label={`${it.title}, ${time}, ${short(it.cinema)}`} />
                    <div>
                      <p className="srow-title">{it.title}</p>
                      <p className="srow-where">
                        {short(it.cinema)}
                        {it.durationMin ? `, ${it.durationMin}′, fino alle ${k.hhmm(endOf(it))}` : ""}
                      </p>
                      {c && <p className="clash-msg">Si sovrappone a {c.join(" e ")}</p>}
                    </div>
                    <button type="button" className="rm" onClick={() => savedStore.remove(it.id)} aria-label={`Togli ${it.title} delle ${time}`}>
                      <X size={22} strokeWidth={1.5} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <button type="button" className="btn saved-go" onClick={close} disabled={!items.length || phase !== "idle"}>
        Aggiungi al calendario
      </button>
    </div>
  );
}

/** Phone: the panel rises from the bottom as a dialog; focus stays inside and goes back to the icon. */
export function SavedDialog({ tz, onClose }: { tz: string; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !el) return;
      const f = [...el.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.getElementById("saved-bag")?.focus();
    };
  }, [onClose]);
  return (
    <div className="sheet-scrim" onClick={onClose}>
      <section ref={ref} className="sheet saved-sheet" role="dialog" aria-modal="true" aria-labelledby="saved-h" onClick={(e) => e.stopPropagation()}>
        <SavedPanel tz={tz} onClose={onClose} />
      </section>
    </div>
  );
}
