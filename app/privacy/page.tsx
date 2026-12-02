import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Privacy · Bijoux", alternates: { canonical: "/privacy" } };

/**
 * Privacy and cookie notice. Every line describes what the code does today: lib/account.ts
 * (account, deletion), lib/report.ts (reports), components/usePlace.ts and useSaved.ts (browser storage).
 * If one of those changes, this page changes with it.
 */
const CONTACT = "privacy@bijouxfilms.com";
const UPDATED = "2 dicembre 2026";

export default function Privacy() {
  return (
    <main className="auth privacy">
      <Link href="/" aria-label="Torna alle locandine">
        <Logo width={168} className="auth-logo" />
      </Link>
      <h1 className="disp">Privacy</h1>
      <p className="hint">Aggiornata il {UPDATED}.</p>

      <h2 className="disp">Chi tratta i dati</h2>
      <p>
        Bijoux lo fanno Alberto Di Maria e Simone Marcucci, contitolari del trattamento. Per qualsiasi richiesta:{" "}
        <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>

      <h2 className="disp">Senza account</h2>
      <p>
        Non raccogliamo niente. La posizione, la città scelta, il tema e i film salvati restano nel tuo browser e non arrivano
        ai nostri server.
      </p>

      <h2 className="disp">Con un account</h2>
      <ul>
        <li>email e password (cifrata); con Google, anche nome e foto del profilo Google;</li>
        <li>indirizzo IP e browser delle sessioni aperte, per tenerti dentro e chiuderle;</li>
        <li>il nome del tuo profilo Letterboxd, la watchlist e i voti che leggiamo dal profilo pubblico o dal file che carichi;</li>
        <li>la posizione e la distanza che scegli nelle impostazioni;</li>
        <li>quali film ti abbiamo già segnalato via mail, per non ripeterli.</li>
      </ul>
      <p>
        Servono solo a mandarti le mail sui film che stai per perdere. Non li vendiamo e non li usiamo per pubblicità.
      </p>

      <h2 className="disp">Segnalazioni</h2>
      <p>
        Se segnali un problema salviamo il testo, la pagina e la vista in cui eri, e un&apos;impronta cifrata dell&apos;indirizzo IP
        che serve solo a limitare gli invii. Non chiediamo l&apos;email.
      </p>

      <h2 className="disp">Fornitori</h2>
      <ul>
        <li>Neon: database e accesso, in Germania;</li>
        <li>Cloudflare: il sito;</li>
        <li>Resend: l&apos;invio delle mail, in Irlanda;</li>
        <li>Google: solo se entri con Google;</li>
        <li>
          TMDB e i siti delle sale: le locandine arrivano dai loro server, che vedono l&apos;indirizzo IP del tuo browser.
        </li>
      </ul>

      <h2 className="disp">Cookie</h2>
      <p>
        Solo cookie tecnici: <code>bijoux.citta</code>, la città che hai scelto, per un anno, e i cookie di sessione quando entri
        nell&apos;account. Nessun cookie di profilazione, nessuna statistica, nessun tracciamento.
      </p>

      <h2 className="disp">Quanto li teniamo e i tuoi diritti</h2>
      <p>
        I dati dell&apos;account restano finché l&apos;account esiste. Da <Link href="/account">Impostazioni</Link>, con Elimina account,
        cancelli tutto, accesso compreso. Puoi chiederci in ogni momento di vedere, correggere, esportare o cancellare i tuoi dati
        scrivendo a <a href={`mailto:${CONTACT}`}>{CONTACT}</a>, e fare reclamo al{" "}
        <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener">
          Garante per la protezione dei dati personali
        </a>
        .
      </p>
    </main>
  );
}
