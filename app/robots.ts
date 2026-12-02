import type { MetadataRoute } from "next";

/**
 * Everything public is open, search engines and AI crawlers alike: the board is what Bijoux is for.
 * Closed: the account (personal, behind login) and the API. bijoux.ing-albertodimaria.workers.dev
 * serves the same pages; the canonical in the layout points them to bijouxfilms.com.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/account", "/accedi"] },
    sitemap: "https://bijouxfilms.com/sitemap.xml",
    host: "https://bijouxfilms.com",
  };
}
