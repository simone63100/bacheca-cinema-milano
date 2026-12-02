import type { SavedItem } from "@/lib/saved";
import { savedStore } from "./useSaved";

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A copy of the tag flies to the saved icon along an arc (0.45 s), then the icon gives a little jump. */
function fly(from: HTMLElement) {
  const bag = document.getElementById("saved-bag");
  if (!bag || reduced()) return;
  const a = from.getBoundingClientRect();
  const b = bag.getBoundingClientRect();
  const ghost = from.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("id");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, { position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, margin: "0", zIndex: "60", pointerEvents: "none" });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost
    .animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 80}px) scale(0.7)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.25)`, opacity: 0.2 },
      ],
      { duration: 450, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    )
    .finished.then(() => {
      ghost.remove();
      bag.animate([{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 300, easing: "ease-out" });
    })
    .catch(() => ghost.remove());
}

/** Showtime tag: the time is the button, tapping it saves the screening (tapping again takes it back). */
export function TimeTag({ item, time, hall, saved, label }: { item: SavedItem; time: string; hall?: string; saved: boolean; label: string }) {
  return (
    <button
      type="button"
      className={`tag${saved ? " in" : ""}${hall ? " two" : ""}`}
      aria-pressed={saved}
      aria-label={`Salva: ${label}`}
      onClick={(e) => {
        e.stopPropagation(); // the row around it opens the film sheet
        const el = e.currentTarget;
        if (savedStore.toggle(item)) fly(el);
      }}
    >
      <span>
        {time}
        {hall && <small>{hall}</small>}
      </span>
    </button>
  );
}
