/** pnpm directors — one-off: re-reads from TMDB the directors stored in their original script (今村昌平 → Shōhei Imamura). */
import { q } from "@/lib/db";
import { isLatin, tmdb } from "@/lib/tmdb";

const films = (await q<{ id: number; tmdb_id: number; director: string }>("SELECT id, tmdb_id, director FROM films WHERE tmdb_id IS NOT NULL AND director IS NOT NULL")).filter(
  (f) => !isLatin(f.director),
);
let fixed = 0;
for (const f of films) {
  const d = await tmdb.details(f.tmdb_id).catch(() => null);
  if (!d?.directors.length || !d.directors.every(isLatin)) {
    console.log(`resta: ${f.director} (tmdb ${f.tmdb_id})`);
    continue;
  }
  await q("UPDATE films SET director = $2 WHERE id = $1", [f.id, d.directors.join(", ")]);
  console.log(`${f.director} → ${d.directors.join(", ")}`);
  fixed++;
}
console.log(`registi corretti: ${fixed}/${films.length}`);
