/** pnpm titles — one-off: English title for films whose original title is not in Latin script (the daily run does it for new films). */
import { q } from "@/lib/db";
import { tmdb } from "@/lib/tmdb";
import { latinLetters } from "@/lib/titles";

const films = (await q<{ id: number; tmdb_id: number; original_title: string }>(
  "SELECT id, tmdb_id, original_title FROM films WHERE tmdb_id IS NOT NULL AND original_title IS NOT NULL AND title_en IS NULL",
)).filter((f) => !latinLetters(f.original_title));
let n = 0;
for (const f of films) {
  const d = await tmdb.details(f.tmdb_id).catch(() => null);
  if (!d?.title_en) continue;
  await q("UPDATE films SET title_en = $2 WHERE id = $1", [f.id, d.title_en]);
  console.log(`${f.original_title} → ${d.title_en}`);
  n++;
}
console.log(`titoli inglesi salvati: ${n}/${films.length}`);
