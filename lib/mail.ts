/** Resend over plain fetch (works in Workers and Neon Functions). No addresses are ever logged. */
import { CINEMAS } from "./cinemas";
import type { FomoFilm, FomoHit } from "./fomo";
import { clock } from "./view";

const RULE_LABEL: Record<FomoHit["rule"], string> = {
  watchlist_last: "dalla tua watchlist, sta per uscire dalle sale",
  loved_special: "uno dei tuoi film del cuore, in proiezione speciale",
  rare_event: "dalle tue liste, solo una o due proiezioni",
};
/** When several rules fire for one film, the block shows the strongest. */
const RULE_RANK: FomoHit["rule"][] = ["loved_special", "watchlist_last", "rare_event"];

/** The app's "arancio" theme (app/globals.css): orange room, white sheet, brown ink. */
const C = { room: "#f78b43", sheet: "#ffffff", ink: "#2b0d02", soft: "#5c3a2a", hot: "#c2410c", line: "#ead6c8" };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** One entry per film: the rules that fired for it (all are recorded as sent) and their screenings, merged. */
export function groupHits(hits: FomoHit[]) {
  const byFilm = new Map<number, { filmId: number; rules: FomoHit["rule"][]; screenings: FomoHit["screenings"] }>();
  for (const h of hits) {
    const g = byFilm.get(h.filmId) ?? { filmId: h.filmId, rules: [], screenings: [] };
    if (!g.rules.includes(h.rule)) g.rules.push(h.rule);
    for (const s of h.screenings) if (!g.screenings.some((x) => x.cinemaId === s.cinemaId && x.startsAt === s.startsAt)) g.screenings.push(s);
    byFilm.set(h.filmId, g);
  }
  return [...byFilm.values()].map((g) => ({
    ...g,
    rule: RULE_RANK.find((r) => g.rules.includes(r))!,
    screenings: [...g.screenings].sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
  }));
}

export function renderFomoMail(hits: FomoHit[], films: FomoFilm[], siteUrl: string, tz = "Europe/Rome") {
  const when = clock(tz).when;
  const name = (id: string) => CINEMAS.find((c) => c.id === id)?.name ?? id;
  const groups = groupHits(hits);
  const blocks = groups.map((g) => {
    const f = films.find((x) => x.filmId === g.filmId)!;
    const link = `${siteUrl}/?film=${g.filmId}`;
    const rows = g.screenings
      .slice(0, 6)
      .map(
        (s) =>
          `<tr><td style="padding:6px 0;border-top:1px solid ${C.line};font:15px Helvetica,Arial,sans-serif;color:${C.ink}">${esc(name(s.cinemaId))}</td><td style="padding:6px 0;border-top:1px solid ${C.line};text-align:right;font:bold 15px Helvetica,Arial,sans-serif;color:${C.hot};white-space:nowrap">${esc(when(s.startsAt))}</td></tr>`,
      )
      .join("");
    const poster = f.poster
      ? `<td width="96" valign="top" style="padding:0 16px 0 0"><a href="${link}"><img src="${esc(f.poster)}" width="96" alt="" style="display:block;width:96px;height:auto;border:0;border-radius:4px"></a></td>`
      : "";
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.sheet}" style="background:${C.sheet};border-radius:12px;margin:0 0 16px">
      <tr><td style="padding:18px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${poster}<td valign="top">
          <p style="margin:0;font:bold 13px Helvetica,Arial,sans-serif;color:${C.hot}">${esc(RULE_LABEL[g.rule])}</p>
          <h2 style="margin:4px 0 10px;font:bold 24px Georgia,serif;line-height:1.15;color:${C.ink}"><a href="${link}" style="color:${C.ink};text-decoration:none">${esc(f.title)}</a></h2>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${rows}</table>
        </td></tr></table>
      </td></tr></table>`;
  });
  const titles = groups.map((g) => films.find((f) => f.filmId === g.filmId)!.title);
  const subject = titles.length === 1 ? `Bijoux · ${titles[0]}` : `Bijoux · ${titles[0]} e altri ${titles.length - 1}`;
  // light only: the orange is the brand, and a forced dark inversion would turn it brown
  const html = `<!doctype html><html lang="it"><head><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"></head>
  <body bgcolor="${C.room}" style="margin:0;background:${C.room};padding:24px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
  <tr><td align="center" style="padding:0 0 18px"><a href="${siteUrl}/"><img src="${siteUrl}/mail-logo.png" width="180" alt="Bijoux" style="display:block;width:180px;height:auto;border:0"></a></td></tr>
  <tr><td>${blocks.join("")}</td></tr>
  <tr><td style="padding:8px 4px 0;font:13px Helvetica,Arial,sans-serif;color:${C.ink}">Ti scriviamo solo quando stai per perderti qualcosa, al massimo una volta al giorno. <a href="${siteUrl}/account" style="color:${C.ink}">Impostazioni</a></td></tr>
  </table></td></tr></table></body></html>`;
  const text = groups
    .map((g) => {
      const f = films.find((x) => x.filmId === g.filmId)!;
      return `${f.title} (${RULE_LABEL[g.rule]})\n${g.screenings.slice(0, 6).map((s) => `  ${name(s.cinemaId)} · ${when(s.startsAt)}`).join("\n")}`;
    })
    .join("\n\n");
  return { subject, html, text: `${text}\n\n${siteUrl}/account` };
}

export async function sendMail(to: string, subject: string, html: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) throw new Error("RESEND_API_KEY / MAIL_FROM mancanti");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}`);
  return (await r.json()) as { id: string };
}
