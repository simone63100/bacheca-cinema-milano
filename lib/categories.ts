/** Categories shown as candy-wrapper labels (spec "Confetteria", Modifica 5). Fixed order: watchlist, restored, original version. */
import type { BoardFilm, BoardScreening } from "./board";

export type Category = "watchlist" | "restaurato" | "vo";

export const CATEGORY_LABEL: Record<Category, string> = { watchlist: "Watchlist", restaurato: "Restaurato", vo: "VO" };

/**
 * For a film (any of its screenings in original version) or for one screening (that screening only).
 * The first one gives the wrapper its colour; the label text always says it too.
 */
export function categories(f: Pick<BoardFilm, "tags" | "screenings">, inWatchlist: boolean, s?: Pick<BoardScreening, "vo">): Category[] {
  const out: Category[] = [];
  if (inWatchlist) out.push("watchlist");
  if (f.tags.includes("restauro")) out.push("restaurato");
  if (s ? s.vo : f.screenings.some((x) => x.vo)) out.push("vo");
  return out;
}
