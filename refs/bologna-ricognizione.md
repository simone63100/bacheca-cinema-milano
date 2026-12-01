# Bologna — ricognizione delle fonti (fase 1)

Data: 2026-12-01. Metodo uguale a `refs/roma-ricognizione.md`: una GET dichiarata (`BijouxBot/1.0`) per pagina, niente challenge da aggirare, prova dei parser del repo (`parse18tickets`, `parseMovieplayer`) sull'HTML di oggi.

## Tabella sale

Legenda riuso: **18t** = `scrapers/_18tickets.ts` tale e quale · **mp** = `scrapers/_movieplayer.ts` (solo oggi, `todayOnly: true`) · **nuovo** = parser da scrivere.

| # | Sala | Indirizzo | Fonte programmazione | Formato | Anti-bot | Orizzonte | Riuso | Prova di oggi |
|---|---|---|---|---|---|---|---|---|
| 1 | **Modernissimo** (Cineteca di Bologna) | Piazza Re Enzo | `https://modernissimo.cinetecabologna.18tickets.it/` | HTML 18tickets | no | ~1 mese (32 giorni) | **18t** | 130 proiezioni, 88 in V.O. |
| 2 | **Lumière** (Cineteca di Bologna) | P.tta P.P. Pasolini 2/b | `https://lumiere.cinetecabologna.18tickets.it/` | HTML 18tickets | no | ~2 settimane | **18t** | 80 proiezioni, 48 in V.O. |
| 3 | **Sala Cervi** (Cineteca di Bologna) | Via Riva di Reno 72 | `https://cervi.cinetecabologna.18tickets.it/` | HTML 18tickets | no | ~11 giorni | **18t** | 31 proiezioni, 19 in V.O. |
| 4 | **Fossolo** (Circuito Cinema) | Viale Abramo Lincoln 3 | `https://fossolo.ccroma.18tickets.it/` | HTML 18tickets (stessa istanza di Roma) | no | ~9 giorni | **18t** | 31 proiezioni |
| 5 | **Odeon** | Via Mascarella 3 | `https://movieplayer.it/cinema/odeon_205/` | movieplayer | no | solo oggi | **mp** | 15 proiezioni |
| 6 | **Rialto Studio** | Via Rialto 19 | `https://movieplayer.it/cinema/rialto-studio_209/` | movieplayer | no | solo oggi | **mp** | 7 proiezioni |
| 7 | **Roma d'Essai** | Via Fondazza 4 | `https://movieplayer.it/cinema/roma-d-essai_210/` | movieplayer | no | solo oggi | **mp** | 3 proiezioni |
| 8 | **Europa Cinema** | Via Pietralata 55/a | `https://movieplayer.it/cinema/europa-cinema_192/` | movieplayer | no | solo oggi | **mp** | 3 proiezioni |
| 9 | **Chaplin** | P.za di Porta Saragozza 5 | `https://movieplayer.it/cinema/chaplin-ex-tiffany_191/` | movieplayer | no | solo oggi | **mp** | 3 proiezioni |
| 10 | **Bellinzona d'Essai** | Via Bellinzona 6 | `https://movieplayer.it/cinema/bellinzona-d-essai_188/` | movieplayer | no | solo oggi | **mp** | 1 proiezione |
| 11 | **Galliera** | Via Matteotti 27 | `https://www.cinemateatrogalliera.it/` | HTML: "● martedì 1° dicembre" / "ore 19:00" / titolo | no | ~1 settimana | **nuovo** | orari dal 1 dic |
| 12 | Tivoli | Via Massarenti 418 | `https://www.cinemativoli.it/` | HTML WordPress a post ("Martedì 1 Dicembre ⏰ Ore 20.45") | no | pochi titoli a settimana | nuovo | 1–2 proiezioni |
| 13 | Nuovo Nosadella | Via L. Berti 2/7 | `https://movieplayer.it/cinema/nuovo-nosadella_203/` | movieplayer | no | solo oggi | mp | 2 proiezioni (sala parrocchiale, seconde visioni) |

Indirizzi presi dalle pagine delle sale (18tickets, movieplayer, siti propri). Le coordinate si ricavano in fase di build, come per Roma.

### Pop Up Cinema (trovato dopo la prima stesura)

Il circuito Pop Up (I Wonder Pictures) vende su 18tickets: `https://popupcinema.18tickets.it/` con una sottodominio per sala, stesso template di Milano. Prova di oggi con `parse18tickets`:

| Sala | Indirizzo | Fonte | Prova |
|---|---|---|---|
| **Medica** | Via Monte Grappa 9 | `https://medica.popupcinema.18tickets.it/` | 77 proiezioni, 20 giorni, 38 in V.O. |
| **Arlecchino** | Via delle Lame 59/a | `https://arlecchino.popupcinema.18tickets.it/` | 49 proiezioni, 12 giorni, 31 in V.O. |
| **Jolly** | Via Marconi 14 | `https://jolly.popupcinema.18tickets.it/` | 36 proiezioni, 10 giorni |
| Bristol | Via Toscana 146 | `https://bristol.popupcinema.18tickets.it/` | 22 proiezioni, nessuna V.O., in periferia: fuori |

### Escluse

| Sala | Perché fuori |
|---|---|
| Bristol | Periferia, programmazione senza V.O. |
| Orione | Il dominio `cinemaorione.it` non risponde, su movieplayer non c'è niente. |
| Tivoli, Nuovo Nosadella | Pochissime proiezioni, seconde visioni. |
| The Space, Smeraldo | Multisala commerciali o senza orari. |

## Costruito (2026-12-01)

**Bologna v1 = 14 sale**, nel codice e con fixture e test:
- 7 su `_18tickets`, senza codice nuovo: Modernissimo, Lumière, Cervi, Fossolo, Medica, Jolly, Arlecchino (`arlecchino-bo`, perché `arlecchino` è già la sala di Milano). Il Modernissimo ha id `modernissimo-bo`: esiste anche a Napoli.
- 6 su `_movieplayer` (solo oggi): Odeon, Rialto Studio, Roma d'Essai, Europa, Chaplin, Bellinzona.
- 1 parser nuovo, `scrapers/galliera.ts`. L'agenda è scritta a mano dentro un post WordPress: il parser la appiattisce in testo, tenendo i link dei film come marcatori, e la legge in ordine (giorno, poi ore, poi titolo). L'anno viene dalla data del post.

`pnpm scrape --dry --city=bologna` di oggi: **13/14**, soglia 11. Il Bellinzona aveva una sola proiezione, già passata all'ora della prova.

## Esiste già un servizio così per Bologna?

In parte. La **Cineteca di Bologna** ha un calendario unico, ma copre solo le sue sale (Modernissimo, Lumière, Cervi, Arena Puccini d'estate). Pop Up ha il suo, solo per le sue sale. movieplayer, MyMovies e ComingSoon elencano tutte le sale, una alla volta e senza filtro d'essai. Non ho trovato niente che metta insieme Cineteca, Pop Up, Odeon, Rialto, Galliera e le sale di quartiere.
