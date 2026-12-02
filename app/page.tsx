import type { Metadata } from "next";
import { cookies } from "next/headers";
import { BoardView } from "@/components/BoardView";
import { loadBoard } from "@/lib/board";
import { DEFAULT_CITY, cityById, isCity, type CityId } from "@/lib/cities";
import { watchlistIds } from "@/lib/watchlist";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ citta?: string }> };

/** City: ?citta= wins, then the cookie the board sets, then Milano. */
async function pickCity(searchParams: Props["searchParams"]): Promise<CityId> {
  const { citta } = await searchParams;
  const saved = (await cookies()).get("bijoux.citta")?.value;
  return isCity(citta) ? citta : isCity(saved) ? saved : DEFAULT_CITY;
}

/**
 * A bare link (no ?citta=) keeps the generic title from the layout, whatever city the cookie remembers:
 * a shared bijouxfilms.com is not about Milano. With ?citta= the title names the city.
 */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { citta } = await searchParams;
  if (!isCity(citta)) return {};
  const title = `Bijoux · cinema d'essai a ${cityById(citta).name}`;
  return { title, alternates: { canonical: `/?citta=${citta}` }, openGraph: { title, url: `/?citta=${citta}` }, twitter: { title } };
}

export default async function Home({ searchParams }: Props) {
  const city = await pickCity(searchParams);
  const [board, watch] = await Promise.all([loadBoard(city), watchlistIds()]);
  return <BoardView key={city} board={watch.length ? { ...board, watch } : board} />;
}
