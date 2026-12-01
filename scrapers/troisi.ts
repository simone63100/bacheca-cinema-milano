import type { Screening } from "@/lib/types";
import { parseJsonLdEvents } from "./_jsonld";

/**
 * cinematroisi.it (liveticket on WordPress): one schema.org Event per screening in the home page's
 * JSON-LD, about five weeks ahead. Names look like "Fjord - VOS (CINEMINI) - 03/12/2026 18:30".
 */
export function cleanTroisiName(raw: string): { name: string; vo: boolean; special: boolean } {
  let name = raw.replace(/\s+-\s+\d{2}\/\d{2}\/\d{4}\s+\d{1,2}:\d{2}\s*$/, "").trim();
  // "(CINEMINI)" is the kids' slot, "01:00" a midnight-show label: neither is part of the title
  name = name.replace(/\(\s*cinemini\s*\)/i, " ").replace(/\s+\d{1,2}:\d{2}\s*$/, "");
  const vo = /(^|[\s(-])vos?(\b|$)/i.test(name);
  name = name.replace(/\s*[-–]?\s*\(?\bvos?\b\)?\s*/gi, " ");
  // liveticket cuts long names: "IL GGG - IL GRANDE GIGANTE GENTILE (THE" loses the dangling bracket
  if (name.lastIndexOf("(") > name.lastIndexOf(")")) name = name.slice(0, name.lastIndexOf("("));
  return { name: name.replace(/\s+/g, " ").trim(), vo, special: false };
}

export const parse = (html: string, pageUrl: string): Screening[] =>
  parseJsonLdEvents(html, "troisi", "Europe/Rome", pageUrl, cleanTroisiName);
