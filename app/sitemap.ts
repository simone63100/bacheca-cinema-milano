import type { MetadataRoute } from "next";
import { CITIES } from "@/lib/cities";

/** The home and one board per city (?citta=<id> has its own title). Films open as a panel, not pages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://bijouxfilms.com";
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    ...CITIES.map((c) => ({ url: `${base}/?citta=${c.id}`, changeFrequency: "daily" as const, priority: 0.8 })),
  ];
}
