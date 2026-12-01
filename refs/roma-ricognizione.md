# Roma — ricognizione delle fonti (fase 1)

Data: 2026-12-01. Solo ricognizione, nessun codice di produzione. Ogni fonte è stata letta con **una** GET dichiarata (`BijouxBot/1.0`), senza aggirare niente. Nessuna sala ha mostrato challenge Cloudflare o CAPTCHA sulla pagina della programmazione (i `recaptcha` trovati su Aquila e CSC stanno solo nei form di newsletter/contatti).

Le prove "parser" sono state fatte facendo girare `parse18tickets` e `parseMovieplayer` del repo sull'HTML scaricato oggi (script usa-e-getta, non committato).

## Tabella sale

Legenda riuso: **18t** = `scrapers/_18tickets.ts` tale e quale · **mp** = `scrapers/_movieplayer.ts` (solo oggi, `todayOnly: true`) · **nuovo** = parser da scrivere.

| # | Sala | Zona | Stato oggi | Fonte programmazione | Formato | Anti-bot | Orizzonte / aggiornamento | Riuso | Prova di oggi |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Nuovo Olimpia** (Circuito Cinema) | Via in Lucina 16g, Centro | attiva | `https://nuovoolimpia.ccroma.18tickets.it/` | HTML 18tickets | no | ~4 settimane (27 giorni a vista) | **18t** | 97 proiezioni, 88 in V.O. |
| 2 | **Quattro Fontane** (Circuito Cinema) | Via delle Quattro Fontane 23 | attiva | `https://quattrofontane.ccroma.18tickets.it/` | HTML 18tickets | no | 2–3 settimane | **18t** | 46 proiezioni, 13 giorni |
| 3 | **Giulio Cesare** (Circuito Cinema) | Viale Giulio Cesare 229, Prati | attiva | `https://giuliocesare.ccroma.18tickets.it/` | HTML 18tickets | no | ~1 settimana | **18t** | 52 proiezioni, 7 giorni |
| 4 | **Greenwich** | Via G.B. Bodoni 59, Testaccio | attiva | `https://green.multisalagreenwichroma.com/` | HTML 18tickets white-label (dominio proprio, stesso template) | no | oggi + domani in home | **18t** | 20 proiezioni, 2 giorni |
| 5 | **Mignon** (stesso gestore del Greenwich) | Via Viterbo 11, Trieste | attiva | `https://mignon.multisalagreenwichroma.com/` | HTML 18tickets white-label | no | ~9 giorni | **18t** | 36 proiezioni, 9 giorni |
| 6 | **Troisi** | Via Induno 1, Trastevere | attiva | `https://cinematroisi.it/` | HTML con **JSON-LD `schema.org/Event`** (una per proiezione, `startDate` ISO); biglietti liveticket | Cloudflare come CDN, nessuna challenge | ~5 settimane (fino al 2027-01-05) | **nuovo** (`_jsonld.ts`, generico) | 87 eventi |
| 7 | **Farnese** | P.za Campo de' Fiori 56 | attiva | `https://www.cinemafarnese.it/` | HTML WordPress: `div.movie.<YYYY-MM-DD>` + `.movie_orari` ("17:15 ita", "19:15 vos ita") | no | 7 giorni | **nuovo** (piccolo) | 52 orari su 7 giorni |
| 8 | **Nuovo Cinema Aquila** | Pigneto | attiva | `https://cinemaaquila.it/questa-settimana/` | HTML WordPress, data esplicita ("martedì 01/12") + orario | no (recaptcha solo nel form) | settimana corrente | **nuovo** | orari presenti, festival RIFF in corso |
| 9 | **Azzurro Scipioni** | Via degli Scipioni 82, Prati | attiva (riaperta 2024) | `https://www.azzurroscipioni.it/programmazione` | HTML testo libero: "giovedì 3 dicembre" / titolo "di Regista" / "ore 21:00" | no | ~10 giorni, irregolare | **nuovo** (fragile, testo libero) | 1 dic → 10 dic |
| 10 | **Nuovo Sacher** (Moretti) | Largo Ascianghi 1, Trastevere | attiva | nessun sito proprio con orari (sacherfilm.eu è la casa di produzione); `https://movieplayer.it/cinema/nuovo-sacher_1265/` | movieplayer | no | solo oggi | **mp** | 2 proiezioni ("Dio ride") |
| 11 | **Eden Film Center** | P.za Cola di Rienzo 74, Prati | attiva | `https://movieplayer.it/cinema/eden-film-center_1237/` | movieplayer | no | solo oggi | **mp** | 19 proiezioni |
| 12 | **Intrastevere** (circuito "Cinema di Roma") | Vicolo Moroni 3, Trastevere | attiva | sito `cinemadiroma.it` carica gli orari via JS → `https://movieplayer.it/cinema/intrastevere_1252/` | movieplayer | no | solo oggi | **mp** | 9 proiezioni |
| 13 | **Tibur** (circuito "Cinema di Roma") | San Lorenzo | attiva | come sopra → `https://movieplayer.it/cinema/tibur_1279/` | movieplayer | no | solo oggi | **mp** | 8 proiezioni |
| 14 | **Casa del Cinema** | L.go Mastroianni 1, Villa Borghese | attiva (ingresso libero, rassegne) | `https://www.casadelcinema.it/it/` blocco "Programma" | HTML WordPress, evento = titolo + data + ora | no | ~2 settimane | **nuovo** | rassegna Spielberg 6–10 dic |
| 15 | Tiziano d'Essai | Flaminio | attiva, seconde visioni | `https://movieplayer.it/cinema/tiziano-d-essai_1281/` | movieplayer | no | solo oggi | mp | 2 proiezioni |

### Escluse o da tenere d'occhio

| Sala | Perché fuori |
|---|---|
| **Cineteca Nazionale — Cinema Trevi** | La Cineteca ha lasciato il Trevi; in primavera 2026 ha programmato allo Spazio Scena e la nuova sala (ex Cinema Europa, restauro con Netflix annunciato a ott. 2025) non risulta aperta. Il 9 nov 2026 CSC ha firmato la convenzione per la riqualificazione. Da ricontrollare quando apre. |
| **Fiamma** | In ristrutturazione (progetto Bettini-Giannelli / Alice nella Città); riapertura annunciata per il 2026 ma non verificata come attiva. |
| **Cine Detour** | Pagina programmazione ferma al 2024. |
| **Delle Provincie d'Essai, Caravaggio d'Essai** | Su movieplayer nessun orario oggi, nessun sito con programmazione trovato. |
| **Politecnico Fandango** | Nessun sito raggiungibile (`cinemapolitecnico.it` non risponde), non su movieplayer. |
| **Apollo 11** | Cineclub, sito fermo al 2023. |
| Eurcine (Circuito Cinema, EUR) | Su 18tickets (`eurcine.ccroma`), ma è un multisala commerciale: fuori dal tema "sale d'essai". |

## Stima

- **Riuso senza codice nuovo: 9 sale.** 5 su `_18tickets` (Nuovo Olimpia, Quattro Fontane, Giulio Cesare, Greenwich, Mignon) e 4 su `_movieplayer` (Sacher, Eden, Intrastevere, Tibur). Per Greenwich e Mignon il parser va bene così: il template è identico, cambia solo il dominio.
- **Parser nuovi: 3 per il lancio, fino a 5 per la copertura piena.**
  1. `_jsonld.ts` per il Troisi: generico (`schema.org/Event` → `startDate`). Si riusa su qualunque sala che pubblichi JSON-LD, comprese le altre sale sui siti WordPress di liveticket.
  2. `farnese.ts`: HTML regolare, con data nella classe CSS. Rischio basso.
  3. `aquila.ts`: HTML con data esplicita. Rischio basso.
  4. `azzurro-scipioni.ts`: testo libero, data senza anno. È il rischio più alto: serve una guardia sul cambio d'anno e test su più fixture.
  5. `casadelcinema.ts`: blocco eventi in home. Rischio basso, ma è una sala di rassegne gratuite e non un d'essai a programmazione continua.
- **Configurazione**: `Europe/Rome`, `tmdbLang: "it-IT"`, `titles: "tmdb"`, `staleAfterHours: 26` (aggiornamento quotidiano come Milano, perché movieplayer dà solo oggi). Si aggiungono `"roma"` a `CityId`, la città in `CITIES` con i quartieri, le sale in `CINEMAS` con le coordinate, e un trigger Neon (o, meglio, Roma dentro il trigger quotidiano di Milano: stesso fuso, stessa ora).
- Le sale su movieplayer accumulano la settimana un giorno per run, come Arcobaleno/Centrale/Mexico a Milano: al primo giorno mostrano solo oggi.

## Esiste già un servizio così per Roma?

No, non ho trovato un aggregatore delle sole sale d'essai di Roma con orari vivi. Cosa c'è:
- **movieplayer.it, MyMovies, ComingSoon**: tutte le sale della città, multiplex compresi, e una sala per volta. Nessun filtro "d'essai" né vista per quartiere.
- **circuitocinema.com** e **cinemadiroma.it**: ognuno mostra solo il proprio circuito (rispettivamente Olimpia, Quattro Fontane, Giulio Cesare ed Eurcine; Lux, Odeon, Intrastevere e Tibur).
- **Zero (zero.eu)**: schede editoriali scritte a mano (es. "Nuovo Sacher: la programmazione di dicembre"), senza orari strutturati; la guida ai cineclub è del 2019.
- **Wanted in Rome**: lista settimanale dei film in lingua originale, ma gli ultimi numeri trovati sono del 2017–2019.

Il vuoto è lo stesso di Milano: tante sale belle in poco spazio, nessuno che le metta su una pagina sola con V.O. e distanza.

## Raccomandazione per il lancio

**Roma v1 = 11 sale**, tutte nel centro storico allargato (Trastevere, Prati, Centro, Testaccio, Pigneto):

1. Nuovo Olimpia, Quattro Fontane, Giulio Cesare, Greenwich, Mignon (18tickets, zero codice)
2. Nuovo Sacher, Eden, Intrastevere, Tibur (movieplayer, zero codice)
3. Troisi (`_jsonld.ts`) e Farnese (`farnese.ts`), i due parser nuovi più semplici. Il Troisi e il Sacher sono le due sale che un romano si aspetta di trovare.

Pass bar suggerito per la build, sullo stile di Milano: `pnpm scrape --dry` con **≥9 sale su 11 con proiezioni**.

**Subito dopo il lancio**: Aquila (facile), poi Azzurro Scipioni (fragile, a parte con i suoi test), poi Casa del Cinema. Cineteca Nazionale quando riapre la sala.

## Bonus per Bologna e Napoli

La stessa istanza 18tickets di Circuito Cinema (`ccroma.18tickets.it`) ospita anche **Metropolitan** (Napoli, via Chiaia) e **Fossolo** (Bologna), più Fiorella e Flora, di cui non ho verificato la città. A Torino il circuito ha un'istanza sua (`cctorino.18tickets.it`: Eliseo, Due Giardini, Nazionale). Per le prossime città il parser 18tickets probabilmente copre già una parte delle sale.
