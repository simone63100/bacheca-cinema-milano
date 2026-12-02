# TODO — restyle Bijoux (richiesta di Piero, 2026-11-22)

Sostituisce la direzione visiva "Mendl's" di `SPEC.md` (rosa cipria + navy). Il resto dello SPEC (scraper, mail FOMO, stack) non cambia.

## Direzione: "Arcanine al buio"
Sala scura, locandina accesa. Riferimento: il set LEGO Arcanine #72160 (scatola nera con alone caldo dietro il pezzo).

- [x] **Sfondo nero** `#0d0c0b` (non nero puro, non rosa). Il rosa è tolto: le locandine devono avere il massimo risalto.
- [x] **Palette Arcanine**, solo come accenti:
  - arancio `#f08a1f` = azione primaria, tab attivo, nastro "ultime N sere" (sostituisce il rosso)
  - sabbia `#dcc196` = testo secondario, filetti, regista/anno
  - nero-striscia `#1b1b1d` = superfici dei pannelli
  - testo principale `#f6ede0` (bianco caldo)
  - viola-lingua `#c98bb5` = un solo uso (es. "in watchlist"), da valutare
- [x] **Alone dietro la locandina centrale** (la "sfumatura" della scatola LEGO): sì, ma ricavato **dalla locandina stessa** (colore dominante, sfumato e a bassa opacità), non fisso arancio. Così l'alone cambia a ogni film come la luce del proiettore. L'arancio resta solo per l'interfaccia. Fallback arancio se il colore non si estrae.
- [x] **Togliere il ricamato**: via il monogramma SVG, il filo tratteggiato, il rumore, la doppia cornice.
- [x] **Logo "Bijoux" leggibile**: via Pinyon Script (la "y" non si legge). Usare Fraunces (SOFT 100) in sabbia/arancio, grande e netto. Verificare a 390px e 1280px.
- [x] Via anche: passe-partout rosa attorno alle locandine, nastro a coda di rondine in rosso. Le locandine hanno solo un filetto sottile sabbia.
- [x] Tipografia: Fraunces per titoli, Jost maiuscolo con tracking per etichette e tab. Niente altri font.

## Locandine più grandi
- [x] Locandina centrale alta almeno ~60% dell'altezza visibile (oggi ~45%). Le laterali scalate di conseguenza, con riflesso (`-webkit-box-reflect`) come nel prototipo nero.
- [x] Verificare che la centrale non venga tagliata a 375px di larghezza.

## Comportamento stile iPod Cover Flow (niente pagina nuova)
- [x] **Nessuno scroll della pagina**: layout a `100dvh`, `overflow: hidden` sul body. Tutto sta in una schermata.
- [x] Barra in alto stile schermo iPod: "Cover Flow" a sinistra, filtri a destra (per te / stasera / per sala, raggio).
- [x] **Clic sulla locandina = la locandina si gira / lascia il posto a un pannello nella stessa schermata**, come l'iPod mostra le tracce dell'album. Niente `/film/[id]` e niente navigazione.
- [x] Il pannello è una **lista**: una riga per proiezione. Intestazione = titolo + regista, anno, tag (v.o., restaurato, watchlist). Righe = **cinema, giorno, orario** (le righe sono i "brani"). Riga selezionata evidenziata in arancio, come la barra blu dell'iPod.
- [x] Solo questa lista scorre (internamente) se ha molte righe. La pagina no.
- [x] Azioni per riga: **+ calendario**, **biglietti / sito sala**. Azioni in intestazione: **trailer**, **Letterboxd**.
- [x] Uscita dal pannello: clic sulla locandina, tasto Esc, freccia sinistra, swipe verso il basso. La locandina torna al suo posto nel Cover Flow.
- [x] Navigazione: frecce sinistra/destra, rotella, swipe, tap sulle laterali. Su desktop anche invio per aprire il pannello.
- [x] La vista "per sala / per giorno" dello SPEC diventa un filtro dentro la stessa schermata, non una sezione sotto (niente scroll).

## Da decidere insieme (aperto)
- [ ] Il viola della lingua serve o è troppo? Si decide guardando una prova a schermo. *(per ora non usato: il tag "in watchlist" arriva quando un utente collega Letterboxd)*
- [ ] Intensità dell'alone: basso e discreto o forte come sulla scatola LEGO? Proposta: partire basso (~25-35% di opacità), regolare a occhio. *(ora 34%, `.glow` in `app/globals.css`: si vede bene su desktop, poco su telefono dove la locandina occupa quasi tutta la larghezza)*
- [x] Modalità chiara: nessuna. Solo scuro.

## Criterio di accettazione
- [x] A 390px e 1280px: nessuno scroll della pagina, in nessuna schermata.
- [x] Clic su una locandina → pannello con cinema e orari nella stessa pagina, senza ricaricare. *(vedi nota 1: l'URL prende `?film=<id>`)*
- [x] Screenshot a 390px e 1280px: sfondo nero, accenti arancio/sabbia, logo "Bijoux" leggibile (la "y" si distingue), locandina centrale più grande di quella attuale.
- [x] Alone cambia colore passando da un film all'altro.
- [x] Contrasto AA su testo sabbia/bianco su nero e su arancio.

## Fatto il 2026-11-22 — note su cosa è stato cambiato rispetto alla richiesta

1. **URL**: il pannello si apre nella stessa pagina, senza navigazione né ricarica, ma l'indirizzo diventa `/?film=<id>` (con `pushState`). Serve perché le mail FOMO e i link condivisi devono aprire direttamente quel film: con "l'URL non cambia" non sarebbe possibile. Il tasto indietro del telefono chiude il pannello. I vecchi link `/film/<id>` reindirizzano qui.
2. **Testo sull'arancio**: nero (`#0d0c0b`), non bianco caldo. Il bianco caldo su arancio ha contrasto ~2,3:1 e non passa AA. Verificato in `tests/contrast.test.ts`.
3. **Alone**: il colore dominante della locandina è calcolato nella pipeline notturna (`lib/accent.ts`) e salvato sul film, non nel browser. Con le locandine di altri domini il browser blocca la lettura dei pixel. Le locandine in bianco e nero usano l'arancio.
4. `-webkit-box-reflect` non esiste su Firefox: lì niente riflesso, il resto è uguale.

Prove: `pnpm e2e` (nessuno scroll a 375/1280 anche col pannello aperto e in "per sala"; pannello con righe; link `/film/<id>`; alone che cambia), Lighthouse accessibilità 100 mobile e desktop, screenshot in `docs/screens/confronto.png`.

## Rifinitura del 2026-11-23 (dopo la review di Alberto)
- Tolta la testata: niente nome dell'app in alto, niente scritta "Cover Flow" (sull'iPod è il titolo di una schermata a cui arrivi da un menu; qui il menu non c'è e la scritta non diceva niente).
- Posizione e raggio spostati in un foglio impostazioni (icona in basso a destra), con "Collega Letterboxd" e la data di aggiornamento. Sullo schermo resta solo il banner se i dati sono vecchi.
- Le tre viste (per te, stasera, per sala) sono parole in basso, dove arriva il pollice, con un punto arancio sulla vista attiva.
- Niente più maiuscoletto spaziato né bottoni a pillola: tag e azioni sono testo semplice. L'urgenza è una riga arancio ("Ultima: mercoledì 21:00, Godard"), non un nastro.
- Riflesso delle locandine più leggero: dietro il titolo non si legge più il manifesto al contrario.

## Da decidere: Simone (2026-12-02)
Domande dalla sessione che aggiunge le città. Dettaglio e caselle anche nella issue #1 (`simone63100/bijoux`). Spunta una scelta o scrivi la tua: la eseguo io.

- [ ] **Cinema Godard senza fonte.** Il PDF Prada è fermo all'11/11. La biglietteria `ticketing.fondazioneprada.org` e tutto fondazioneprada.org rispondono ai bot con una challenge Cloudflare, che non aggiriamo. ComingSoon dice "programmazione sospesa". Scegli: **A** nasconderlo dalla bacheca finché non torna una fonte · **B** lasciarlo visibile senza proiezioni (com'è ora) · **C** chiedere a Fondazione Prada un feed o di far passare `BijouxBot/1.0`.
- [ ] **Wanted Clan solo soci.** Sala nuova a Milano (Spazio Tertulliano, Via Tertulliano 68), letta da Mailticket. Si entra solo con la tessera (5 €, chiesta 24 ore prima) e oggi la scheda non lo dice. Scegli: **A** un campo "solo soci" con il link al modulo nella scheda della sala · **B** va bene così · **C** toglierlo. Dettaglio in `refs/wanted-clan.md`.
