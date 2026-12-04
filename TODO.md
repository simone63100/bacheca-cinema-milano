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

- [x] **Cinema Godard senza fonte.** *(superata dalla decisione del 3 dic sotto: fonte manuale)* Il PDF Prada è fermo all'11/11. La biglietteria `ticketing.fondazioneprada.org` e tutto fondazioneprada.org rispondono ai bot con una challenge Cloudflare, che non aggiriamo. ComingSoon dice "programmazione sospesa". Scegli: **A** nasconderlo dalla bacheca finché non torna una fonte · **B** lasciarlo visibile senza proiezioni (com'è ora) · **C** chiedere a Fondazione Prada un feed o di far passare `BijouxBot/1.0`.
- [x] **Wanted Clan solo soci.** *(decisione di Simone 3 dic: B, va bene così)* Sala nuova a Milano (Spazio Tertulliano, Via Tertulliano 68), letta da Mailticket. Si entra solo con la tessera (5 €, chiesta 24 ore prima) e oggi la scheda non lo dice. Scegli: **A** un campo "solo soci" con il link al modulo nella scheda della sala · **B** va bene così · **C** toglierlo. Dettaglio in `refs/wanted-clan.md`.

## Richieste di Simone (2026-12-02, sera)
Scritte da Claude su dettatura di Simone, senza cambiare il codice. Le cose segnate "da verificare" sono ipotesi, non diagnosi. Gli screenshot e il video citati li ha Simone.

### Priorità alta
- [x] **Cinema Godard: programma da inserire, subito.** È il cinema preferito di Simone. Decisione di Simone (3 dic) sulla domanda aperta qui sopra: né A né B né C. Sulla biglietteria (`https://ticketing.fondazioneprada.org/ticketing/UIPublic/CinemaHome.aspx`) la programmazione c'è, come **immagine**, ed è già pubblicata fino ai primi di gennaio. Simone ha mandato gli screenshot e sono trascritti in `refs/godard-programma-2026-12.md` (3 dic → 3 gen, 54 proiezioni): da caricare nel database, e da ricontrollare con la pagina prima. Resta da risolvere per le settimane dopo (lettura automatica dell'immagine, visto il blocco Cloudflare sui bot) e come inserire le proiezioni senza passare dallo scraper.
  *Fatto (3 dic): il Godard ora legge una fonte manuale, `scrapers/__data__/godard.json`, come una sala qualsiasi: la run notturna la carica, la abbina a TMDB e la mostra. Il file si rigenera dalla tabella con `pnpm godard:refs refs/godard-programma-<mese>.md` (incontri → speciale, "(ita)" → versione italiana, registi dalle note sopra la tabella). Per le settimane dopo: Simone manda gli screenshot, si trascrive la tabella in `refs/`, si lancia lo script, test, commit e deploy della function. Quando il file non ha più date future la run segnala il Godard come fonte ferma: è il promemoria. Non l'ho potuto ricontrollare con la pagina della biglietteria, che blocca anche me: la fonte sono gli screenshot di Simone.*
- [x] **"Per te" non mostra tutti i film.** Esempio: *Hexe – Il regno delle streghe* (Jason Hand, 2026, Colosseo, gio 3 dic 17:00) compare in "Per sala" ma non in "Per te". Simone si aspetta che "Per te" li mostri **tutti**, i cinema vicini per primi e quelli lontani in fondo (da scorrere), non che alcuni spariscano. Da verificare: `rankForYou` in `lib/view.ts` ordina per "film difficili da prendere" e `components/BoardView.tsx` taglia a 24 (`slice(0, 24)`); Hexe ha poche ragioni per salire in classifica, quindi probabilmente resta fuori dal taglio. Decidere la regola: ordine per distanza della sala, senza taglio?
  *Fatto (3 dic): niente più taglio a 24. Prima i film delle sale nel raggio scelto, nell'ordine di prima (i più difficili da prendere in testa); poi tutti gli altri della città, dalla sala più vicina alla più lontana. Nessun film sparisce (`forYou` in `lib/view.ts`, test in `tests/rules.test.ts`).*
- [ ] **Quali film prende il sito?** Solo cinema d'autore o anche multisala (UCI ecc.)? Hexe è un Disney, quindi qualcosa di non d'essai entra. Simone vuole sapere la regola e, se serve, deciderla.
  *La regola oggi (3 dic): la scelta è per sala, non per film. Prendiamo tutto quello che proiettano le sale della lista (`lib/cinemas.ts`), scelte perché d'essai; nessun multisala tipo UCI. Ma alcune sale d'essai, come il Colosseo, proiettano anche film commerciali, e quelli entrano. Se Simone vuole toglierli si può (per esempio niente film di grandi studi con molte sale in città), ma è una scelta sua: resta aperta.*

### Città da aggiungere
- [ ] Verona, Palermo, Genova, Bari, Catania, Brescia, Padova, Modena (come le altre: `refs/<città>-ricognizione.md`, scraper, soglia in `CLAUDE.md`).

### Cinema
- [x] **Wanted Clan** è già nella bacheca (commit `c116af2`), ma Simone vuole mostrarlo a un'amica che ci lavora, quindi deve essere giusto. Verificare la settimana 3–6 dic sui programmi pubblicati come immagini su `https://www.wantedcinema.eu/it/home`: gio 3 e ven 4: 17:00 *Urchin*, 19:00 *Palestina 36 – Quando tutto ebbe inizio*, 21:00 *Il canto della foresta*. Sab 5: 16:00 *Mary Anning, cacciatrice di fossili* (versione italiana), 19:00 *Il canto della foresta*, 21:00 *Palestina 36*. Dom 6: 17:00 e 21:00 *Il canto della foresta*, 19:00 *Palestina 36*. Il programma dice "l'ingresso è riservato ai soci Wanted Clan". Decisione di Simone (3 dic) sulla domanda "solo soci": **B, va bene così.** Simone ha fatto la tessera l'anno scorso e conferma che si fa in sala in circa 5 minuti, quindi i film si vedono comunque. In `refs/wanted-clan.md` c'è scritto "da chiedere 24 ore prima": da correggere.
  *Verificato (3 dic) contro Mailticket, da cui legge lo scraper: giovedì e venerdì coincidono. Mancava Mary Anning di sabato alle 16 (e Eternal, sempre il 5): i film con una data sola hanno una pagina diversa che lo scraper non leggeva, ora la legge (test in `tests/scrapers.test.ts`). Domenica ci sono anche Urchin alle 11:00 e alle 13:00: non sono nel programma in immagine, ma Mailticket li vende, quindi restano. La nota sulla tessera in `refs/wanted-clan.md` è corretta.*

- [ ] **Luci Cinema (Pioltello): aggiungere come sala (4 dic).** Richiesta di Simone: aggiungere Luci Cinema di Pioltello. Non c'è ancora in `lib/cinemas.ts`. Da fare: trovare la fonte degli orari (sito del cinema o Movieplayer), scrivere lo scraper, **Deciso da Simone: Pioltello conta come Milano**, quindi va nella lista di Milano insieme alle altre sale (anche se è nell'hinterland; attenzione a come entra nel raggio/distanze).
- [ ] **Arcobaleno: nel sito sembra vuoto, ma il cinema ha la programmazione (4 dic, 11:40).** Simone guarda la sala Arcobaleno in Per sala e la trova vuota, mentre sul sito del cinema i film ci sono. Cosa ho trovato (senza vedere i dati veri del sito, che stanno in Neon): l'Arcobaleno è letto da Movieplayer con `todayOnly: true`, e la pagina Movieplayer mostra **solo gli orari di oggi** (stamattina: Fjord 19:10 e 21:15 v.o., Il Re dei Re 15:00/17:10/19:10, Storie parallele 14:50, Succederà questa notte 15:00/17:20/19:20/21:30, Wild Horse Nine 17:00/21:40). Il parser aggiunge un giorno per volta, a ogni esecuzione giornaliera. Quindi i giorni dopo oggi restano vuoti finché non arrivano, e se una run salta anche oggi può restare vuoto. Stessa cosa per Centrale e Mexico. Da verificare: (1) cosa c'è davvero nel database per l'Arcobaleno oggi e nei prossimi giorni; (2) se il sito dell'Arcobaleno (o un'altra fonte) pubblica la settimana intera, per leggere tutti i giorni subito. Non ho trovato io una pagina con la settimana. **Conferma di Simone (4 dic, 11:47):** sì, dell'Arcobaleno è coperto solo oggi, gli altri giorni no: è proprio il limite dei soli orari di oggi. Il problema è confermato, resta da trovare una fonte con la settimana.

### Grafica
- [x] **Sticker sulla locandina, stile VHS.** Invece di scrivere "VO", "restauro 4K" ecc. sotto la locandina, adesivi 3D attaccati sopra (copre un po' la copertina, va bene). Sul telefono il ticket "VO" occupa troppo spazio: spostarlo sulla copertina. Da decidere: tutti dello stesso colore (come gli adesivi delle VHS) o in palette. *(Fatto il 3 dic, c4691be: adesivi "VO" e "Restaurato" in alto a sinistra sulla copertina del carosello, tutti gialli come le righe del logo, con filo d'inchiostro, riflesso lucido e un po' storti; scelto un colore solo da Alberto. Sotto il titolo non ci sono più etichette; restano nella vetrina di Stasera e nel foglio orari.)*
- [x] **Font dei titoli dei film** (oggi Newsreader, `app/layout.tsx`): a Simone sembra "vibe-coded", da cercare un altro font. *(Fatto il 3 dic, c4691be: Corben 700, un graziato morbido anni '70 parente del logo, in carosello, foglio orari, vetrina e Salvati; scelto da Alberto tra Corben, Archivo stretto e Gloock, tavola in `refs/grafica-3dic-B.png`.)*
- [x] **Seghettatura in fondo alla locandina** (il bordo a zig-zag): ha uno scopo? Se no, toglierla. Spiegare a Simone perché c'è. *(Tolta il 3 dic, c4691be. Era la "fascetta" della spec Confetteria di Piero: il colore della categoria principale del film (oro watchlist, verde restaurato, celeste VO) lungo il bordo, come la carta di una caramella. Con gli sticker sulla copertina non diceva più niente.)*
- [x] **Animazione di apertura scheda.** Quando si apre una copertina c'è uno "scalino" e poi torna su: renderla fluida. Simone ha un video. *(Fatto il 3 dic, c4691be, senza bisogno del video: lo scalino veniva dalla rotazione 3D, la prospettiva faceva salire la scheda 39px sopra lo schermo e poi riscendere. Ora su telefono la scheda cresce dal riquadro della locandina in 380 ms e il bordo scende senza rimbalzi; su desktop scivola di lato come prima.)*

- [ ] **Sticker da rifare (3 dic, sera).** Gli adesivi fatti oggi (tutti gialli, "VO" e "Restaurato" in alto a sinistra) non piacciono a Simone, che li immaginava come un foglio di **adesivi da prezzo/offerta vintage** (la foto la manda lui ad Alberto: non l'ho messa nel repo perché non so di chi sia). Cosa vuole vedere: forme diverse (cerchi, ovali, cartellini con bordo a dentelli o strappato, etichette rettangolari, scudetti, stelle), colori piatti e saturi (rosso, arancio, giallo, verde, crema, bianco), scritte grosse e condensate o a mano, qualche codice a barre, leggermente storti. L'idea resta: un adesivo per ogni etichetta (VO, restauro 4K, anteprima, ultime sere), ognuno con la sua forma e il suo colore, attaccato sulla locandina. **Posizione:** l'adesivo deve stare tutto dentro la locandina. Ora (es. "Restaurato" su Girl Friends) sporge a sinistra e in alto fuori dal bordo: va tenuto interamente sulla copertina, con un po' di margine. **Stile preferito (messaggio delle 19:53):** Simone ha mandato un esempio di cartellini da supermercato a stella/esplosione ("sale", "promotion", "new"): sagoma a scoppio a punte, giallo vivo con bordo rosso, scritta in rilievo con contorno. Dice "così gasano parecchio": al posto di "sale" vanno le scritte che servono a noi (VO, Restaurato, Anteprima, Ultime sere…), **con i colori del sito** (arancione e bianco, non il giallo/rosso dell'esempio). Anche questa immagine la manda lui ad Alberto. **Terzo riferimento (19:55):** "così anche molto belli": vecchie etichette del prezzo da negozio (prezzatrice), invecchiate e consumate. Tratti da prendere: forme con bordo a intaglio o ondulato, rettangoli con angolo strappato o mancante, un cerchio dentellato (tipo "IMPORT"), un tondo nero/bianco (tipo "PROMOTION COPY"), foro o buchino, cifre timbrate a inchiostro, carta macchiata e sgualcita, scritte tagliate sul bordo. Colori: giallo, arancio, rosso, verde, bianco sporco. Da adattare ai colori del sito. Mix delle tre immagini: forme a esplosione e forme da etichetta prezzo, tutte con scritte nostre. Anche questa la manda lui ad Alberto.

- [ ] **Titolo tagliato: la "y" di "Poetry" (3 dic, sera).** Nella scheda del film (Poetry, Lee Chang-dong, 2010) la coda della "y" nel titolo è tagliata in basso: il font Corben grande ha il discendente che esce dalla riga e viene tagliato (probabile line-height troppo basso o overflow nascosto sul titolo). Da controllare su tutti i titoli con lettere che scendono (y, g, p, q, j), anche a più righe e su telefono.

- [ ] **Cartellino dell'orario da ridisegnare (3 dic, sera).** L'orario va bene com'è, e anche come funziona (toccandolo si salva). Quello che non piace a Simone è **il cartellino come grafica** (`TimeTag`: rettangolo arancio con buchino e l'ora): va ripensato graficamente. Non ha indicato come lo vuole; può darsi che lo leghi allo stesso discorso degli sticker (etichette da prezzo vintage), ma questo è un mio dubbio, non una sua richiesta.

- [ ] **Scheda su telefono: titoli lunghi che sbordano (4 dic, mattina).** Simone: "qua il sito si sminchia". Screenshot da iPhone, vista Per sala, sala Colosseo, film *Hunger Games – L'alba sulla mietitura* (Francis Lawrence, 2026). Cosa si vede: (1) il titolo originale in corsivo ("The Hunger Games: Sunrise on the Re…") esce dallo schermo a destra e viene tagliato; (2) il titolo grande in Corben su tre righe sale e si sovrappone al fondo della locandina (la prima riga tocca il riflesso sotto la copertina); (3) il blocco titolo non sembra centrato rispetto alla locandina. Da sistemare per i titoli lunghi, sia italiani sia originali: andare a capo invece di uscire dallo schermo, e non coprire la locandina. Vale anche per il problema della "y" tagliata di Poetry (voce sopra), che potrebbe avere la stessa causa. Resta anche il badge "VO" che sporge fuori dal bordo sinistro della locandina (già nella voce sticker).

- [ ] **Riferimenti di eleganza: confetterie di lusso (4 dic, 12:05).** Simone ha mandato tre siti di confetterie italiane di lusso come riferimento per **abbellire** Bijoux: https://conticonfetteria.it/?lang=it (quello che gli piace di più), https://www.marchesi1824.com/it-eu e https://www.dicarlo.it. Da prenderli come ispirazione per l'aspetto (non per copiare codice o immagini). Nota: leggendo i siti come testo non si vedono colori e font, quindi i dettagli visivi vanno guardati dal vivo (Simone può mandare screenshot).
  - **Conflitto da decidere (lo sa Simone):** gli sticker (VHS/discount, prezzi vintage, esplosioni) sono in contrasto con un'estetica di lusso. Per ora **si tengono entrambi**, anche se cozzano; poi Simone deciderà come aggiustare.
  - **Cosa ho visto aprendo i siti nel browser (4 dic, 12:10; schermata stretta tipo telefono, leggo font e colori dal codice):**
    - *Conti Confetteria:* sfondo bianco, testo quasi nero (#222). Titoli in **EB Garamond** (h2 da 60 px), testo in **Jost** (sans leggera); menu in maiuscolo piccolo. Logo ovale piccolo al centro dell'intestazione. Foto grandi a tutta larghezza (scatole esagonali con piastrelle, confetti), carosello con un'etichetta piccola "SHOP NOW" a bordo sottile. Molto spazio bianco, nessuna illustrazione.
    - *Marchesi 1824:* sfondo bianco/avorio, testo quasi nero. Titoli in **Adobe Caslon** (48 px), testo in **Neue Haas Unica** (sans neutra). Logo corsivo piccolo al centro, foto a tutta larghezza, pulsanti pieni neri.
    - *Di Carlo:* testo blu notte (rgb 22,44,63) su bianco, font **Petrona** (serif) ovunque. Fascia annunci color oro in alto, logo piccolo al centro, foto grandi di prodotto con titoli sovrapposti in bianco.
    - *In comune:* serif classico per i titoli, sfondo chiaro, colori pochissimi, logo piccolo al centro, foto grandi e molto spazio. Nessun elemento "da discount". Nota: Bijoux oggi è su fondo scuro, quindi il riferimento va tradotto, non copiato.
  - *Dubbio mio, non richiesta:* i due stili vanno insieme solo se uno resta contenuto (per esempio sticker piccoli sopra uno sfondo e un'impaginazione molto sobri).

- [ ] **Carosello su telefono: scorrendo veloce salta i film (4 dic, 14:17).** Simone ha notato che da telefono, se scorre le copertine in fretta, il carosello salta i film e va a quelli successivi: per fermarsi sul film giusto deve scorrere **lentamente**. Da sistemare così che anche uno scorrimento veloce non salti nessun film (si deve poter scorrere una copertina alla volta, o fermarsi sul film vicino al punto in cui si lascia il dito).

### Altro
- [x] **Banner cookie.** Oggi qualcuno gli ha chiesto "non ha il banner per accettare i cookie?" e non ha saputo rispondere. `/privacy` dice che ci sono solo cookie tecnici (`bijoux.citta` e sessione). Serve una risposta chiara da dare, e decidere se basta l'informativa o serve un banner o un link visibile dalla home.
  *Risposta (3 dic): il banner non serve. Le linee guida del Garante (2021) chiedono il consenso solo per cookie di profilazione o di terze parti che tracciano. Bijoux ha solo cookie tecnici (`bijoux.citta` e la sessione dopo il login), niente analytics, pubblicità o embed; posizione, tema e film salvati restano nel browser. Basta l'informativa, che c'è: `/privacy`, linkata dal foglio impostazioni, dall'accesso e da `/account`.*

### Email FOMO (3 dic, da una mail ricevuta da Simone)
- [x] **Film duplicati.** Nella mail di Simone *Naked – Nudo* e *The Dreamers – I sognatori* compaiono due volte, con le stesse sale e gli stessi orari: una volta come "dalla tua watchlist, sta per uscire dalle sale" e una come "dalle tue liste, solo una o due proiezioni". Da verificare: in `lib/fomo.ts` ogni regola produce un suo risultato (`watchlist_last` e `rare_event` possono scattare insieme per lo stesso film) e `lib/mail.ts` disegna un blocco per ogni risultato. Un blocco per film, con la ragione più forte (o le due unite).
- [x] **Niente locandine.** L'app è tutta basata sulle copertine, la mail no: ogni film deve avere la sua locandina (come nell'app, via URL TMDB).
- [x] **Logo.** In testa c'è la parola "Bijoux" in Georgia, non il logo vero (quello dell'app, Fraunces con il bordo arancio). Mettere il logo vero, come immagine.
- [x] **Branding.** Mancano i colori del sito, l'arancione in particolare: la mail è ancora nella palette "Arcanine al buio" (nero, sabbia, `#f08a1f`), e non nell'arancio e bianco scelto il 30 nov (vedi `CLAUDE.md`). Allineare colori, font e sticker/bollini a quelli dell'app, e controllare come viene in modalità scura di Gmail (nello screenshot di Simone i colori sono invertiti).
  *Fatto (3 dic), `lib/mail.ts`: un blocco per film con la ragione più forte (le altre restano registrate, così non tornano il giorno dopo); locandina di ogni film; in testa il logo vero come immagine (`public/mail-logo.png`); sfondo arancio `#f78b43`, schede bianche e testo bruno come il tema arancio dell'app. Per la modalità scura la mail dichiara "solo chiaro": Gmail sul web e Apple Mail lo rispettano, l'app Gmail può comunque scurire i colori e da lì non si può impedire. Test in `tests/mail.test.ts`.*

### Sicurezza
- [ ] **Test di sicurezza del sito (richiesta di Simone, 3 dic): "bucarlo" noi per ridurre la vulnerabilità.** Un giro di prove sul nostro sito, prima che lo faccia qualcun altro. Solo su Bijoux (meglio sull'ambiente locale o su una copia con dati finti, non sui dati reali degli utenti) e con le regole del repo: niente segreti nei log, niente dati personali nei commit. Punti da guardare, scelti dal codice:
  - login e account: email/password e Google (Neon Auth), reset password, "Elimina account" (`/account`, `/api/auth`), sessioni e cookie;
  - input degli utenti: modulo "Segnala" (`components/ReportForm.tsx`, `lib/report.ts`), username Letterboxd, ricerca e parametri nell'indirizzo (`?film=`, `?view=`, città): iniezioni, XSS, limiti di lunghezza e di frequenza;
  - la function `daily` e il suo `CRON_SECRET` (`functions/daily.ts`): che non si possa chiamare dall'esterno e che l'invio di mail non si possa abusare;
  - le mail FOMO (`lib/mail.ts`): che un utente non possa far scrivere a un altro o far arrivare contenuto non controllato;
  - intestazioni di sicurezza e `middleware.ts`, dipendenze (`pnpm audit`), che nessun segreto finisca nel repo pubblico né nei bundle.
  Alla fine una lista di cosa è stato trovato e corretto.
