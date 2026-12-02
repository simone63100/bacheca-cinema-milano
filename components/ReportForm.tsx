"use client";
import { useActionState, useState } from "react";
import { sendReport, type ReportState } from "@/lib/report";
import type { ReportContext } from "@/lib/report-core";

const idle: ReportState = { ok: true, message: "" };

/** "Segnala un problema": a row in the settings that opens a text box. Context travels with it. */
export function ReportForm({ context }: { context: ReportContext }) {
  const [open, setOpen] = useState(false);
  const [state, send, sending] = useActionState(sendReport, idle);
  const sent = state.ok && !!state.message;
  return (
    <div className="report">
      <button type="button" className="report-toggle" aria-expanded={open} aria-controls="report-form" onClick={() => setOpen((o) => !o)}>
        Segnala un problema
      </button>
      {open && (
        <form id="report-form" action={send} className="report-form">
          {sent ? (
            <p className="report-done" role="status">
              {state.message}
            </p>
          ) : (
            <>
              <textarea name="body" aria-label="Segnala un problema" rows={4} maxLength={2000} required minLength={3} autoFocus />
              {/* honeypot: hidden from people and screen readers, bots fill it */}
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
              <input type="hidden" name="context" value={JSON.stringify(context)} />
              <button className="btn" type="submit" disabled={sending}>
                {sending ? "Invio…" : "Invia"}
              </button>
              {!state.ok && (
                <p className="report-err" role="alert">
                  {state.message}
                </p>
              )}
            </>
          )}
        </form>
      )}
    </div>
  );
}
