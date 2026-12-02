/** The signed-in user's Letterboxd watchlist, as TMDB ids (spec "Confetteria", Modifica 2). Server only. */
import { auth } from "./auth/server";
import { q } from "./db";

/** Empty for anyone not signed in or without Letterboxd: the board looks the same for them. Never throws. */
export async function watchlistIds(): Promise<number[]> {
  try {
    const { data } = await auth().getSession();
    const id = data?.user?.id;
    if (!id) return [];
    const rows = await q<{ tmdb_id: number }>("SELECT tmdb_id FROM user_films WHERE user_id = $1 AND kind = 'watchlist'", [id]);
    return rows.map((r) => Number(r.tmdb_id));
  } catch {
    return []; // a broken session or a slow DB must not take the home page down
  }
}
