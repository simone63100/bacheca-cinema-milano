"use server";
import { headers } from "next/headers";
import { q } from "./db";
import { sendMail } from "./mail";
import { REPORT_PER_HOUR, cleanBody, cleanContext, reportMail } from "./report-core";

export interface ReportState {
  ok: boolean;
  message: string;
}

/** Hashed, salted IP: enough to count reports per device, never stored in clear. */
async function senderKey(ip: string): Promise<string> {
  const data = new TextEncoder().encode(`${process.env.CRON_SECRET ?? "bijoux"}|${ip}`);
  const h = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

/**
 * Stores the report first, then mails it to ADMIN_EMAIL (Resend): a failed mail loses nothing.
 * The address lives only in the Worker secrets, never in the page or the repo.
 */
export async function sendReport(_prev: ReportState, form: FormData): Promise<ReportState> {
  if (String(form.get("website") ?? "")) return { ok: true, message: "Segnalazione inviata" }; // honeypot: bots fill every field
  const body = cleanBody(form.get("body") as string | null);
  if (!body) return { ok: false, message: "Scrivi cosa non va" };
  const ctx = cleanContext(form.get("context") as string | null);
  const h = await headers();
  const sender = await senderKey(h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local");

  const [{ n }] = await q<{ n: number }>("SELECT count(*)::int AS n FROM reports WHERE sender = $1 AND created_at > now() - interval '1 hour'", [sender]);
  if (n >= REPORT_PER_HOUR) return { ok: false, message: "Troppe segnalazioni ravvicinate: riprova tra un'ora" };

  const [{ id }] = await q<{ id: number }>("INSERT INTO reports (body, context, sender) VALUES ($1, $2, $3) RETURNING id", [body, JSON.stringify(ctx), sender]);
  const to = process.env.ADMIN_EMAIL;
  if (to) {
    try {
      const m = reportMail(body, ctx, h.get("user-agent"));
      await sendMail(to, m.subject, m.html, m.text);
      await q("UPDATE reports SET mailed = true WHERE id = $1", [id]);
    } catch (e) {
      console.error(`segnalazione ${id}: mail non partita: ${(e as Error).message}`); // stored anyway
    }
  }
  return { ok: true, message: "Segnalazione inviata" };
}
