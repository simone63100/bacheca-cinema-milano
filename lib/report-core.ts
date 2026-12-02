/** "Segnala un problema": pure part (validation, context, mail body), tested without DB or network. */

export const REPORT_MAX = 2000;
/** Per device (hashed IP), per hour: enough for a real person, too few for a spam channel. */
export const REPORT_PER_HOUR = 3;

export interface ReportContext {
  city?: string;
  film?: string;
  view?: string;
  theme?: string;
  viewport?: string;
  page?: string;
}

const KEYS: (keyof ReportContext)[] = ["city", "film", "view", "theme", "viewport", "page"];

/** Keeps only the known keys, as short strings: the client sends it, so nothing else gets through. */
export function cleanContext(raw: string | null): ReportContext {
  let o: unknown;
  try {
    o = JSON.parse(raw ?? "{}");
  } catch {
    return {};
  }
  if (!o || typeof o !== "object") return {};
  const out: ReportContext = {};
  for (const k of KEYS) {
    const v = (o as Record<string, unknown>)[k];
    if (typeof v === "string" && v.trim()) out[k] = v.trim().slice(0, 160);
  }
  return out;
}

export function cleanBody(raw: string | null): string | null {
  const s = (raw ?? "").replace(/\r\n/g, "\n").trim();
  return s.length >= 3 ? s.slice(0, REPORT_MAX) : null;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function reportMail(body: string, ctx: ReportContext, ua: string | null) {
  const rows: [string, string | undefined][] = [
    ["Città", ctx.city],
    ["Film aperto", ctx.film],
    ["Vista", ctx.view],
    ["Tema", ctx.theme],
    ["Schermo", ctx.viewport],
    ["Pagina", ctx.page],
    ["Browser", ua?.slice(0, 200)],
  ];
  const filled = rows.filter((r): r is [string, string] => !!r[1]);
  const subject = `Bijoux · segnalazione${ctx.city ? ` (${ctx.city})` : ""}`;
  const text = `${body}\n\n${filled.map(([k, v]) => `${k}: ${v}`).join("\n")}`;
  const html = `<!doctype html><html lang="it"><body style="font:15px/1.5 Helvetica,Arial,sans-serif;color:#2b0d02">
<p style="white-space:pre-wrap;margin:0 0 18px">${esc(body)}</p>
<table style="border-collapse:collapse;font-size:13px">${filled.map(([k, v]) => `<tr><td style="padding:2px 12px 2px 0;color:#7a4a35">${k}</td><td>${esc(v)}</td></tr>`).join("")}</table>
</body></html>`;
  return { subject, text, html };
}
