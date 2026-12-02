# Firenze — ricognizione delle fonti e lancio

Data: 2026-12-02. Metodo uguale a `refs/roma-ricognizione.md`: una GET dichiarata (`BijouxBot/1.0`) per pagina, niente challenge da aggirare, prova dei parser sull'HTML di oggi.

## Tabella sale

| # | Sala | Indirizzo | Fonte | Formato | Riuso | Prova di oggi |
|---|---|---|---|---|---|---|
| 1 | **La Compagnia** (Fondazione Sistema Toscana) | Via Cavour 50r | `https://www.cinemalacompagnia.it/programma/` | HTML WordPress a schede: `li.tab-btn[data-id]` con la data, `div.tab#N` con `.hour`, `.film_titolo`, `.film-credits` ("v.o. sott. italiano") | **nuovo** (`lacompagnia.ts`) | 26 proiezioni, 7 giorni (festival River to River in corso) |
| 2 | **Spazio Alfieri** | Via dell'Ulivo 6 | `https://www.spazioalfieri.it/` (slider della home) | una riga per giorno: "Club kid 15.00 (ita) – 19.00 (vos); …", data `MM.GG.AAAA` | **nuovo** (`alfieri.ts`) | 28 proiezioni, 7 giorni |
| 3 | **Fiorella Atelier** | Via D'Annunzio, Campo di Marte | `https://movieplayer.it/cinema/fiorella-atelier_443/` | movieplayer | **mp** | 9 proiezioni |
| 4 | **Flora Atelier** | Piazza Dalmazia, Rifredi | `https://movieplayer.it/cinema/flora_444/` | movieplayer | **mp** | 14 proiezioni |
| 5 | **Principe** | Viale Matteotti | `https://movieplayer.it/cinema/principe_454/` | movieplayer | **mp** | 6 proiezioni |
| 6 | **Il Portico** | Via Capo di Mondo 66 | `https://movieplayer.it/cinema/portico_453/` | movieplayer | **mp** | 6 proiezioni |

Note:
- La Compagnia vende su `cinemalacompagnia.ticka.it`: il link di ogni proiezione porta lì. "v.o. italiano" (film italiano) non conta come V.O.; il prefisso "[SALETTA]" (la sala piccola) viene tolto dal titolo.
- Lo Spazio Alfieri scrive le date all'americana: "12.01.2026" è il 1° dicembre. La rassegna tra virgolette in testa ("“Lavorare Stanca” – Sorry We Missed You") viene tolta.

### Escluse

| Sala | Perché fuori |
|---|---|
| **Giunti Odeon** | Un film a settimana in V.O., tutti gli spettacoli alle 21:00 ("Programmazione completa"). Sito Next.js con classi Tailwind: parser fragile per una sala con un titolo solo, e oggi è un film commerciale (Hunger Games). Da rivedere se torna a programmare d'essai. |
| Stensen | Il sito non mostra orari; la sala collegata (Sala Esse) è a 0 su movieplayer. |
| Adriano, Marconi | Programmazione commerciale. |
| Fiamma | Nessun orario su movieplayer. |

## Costruito (2026-12-02)

**Firenze v1 = 6 sale, 2 parser nuovi.** Soglia della run **4/6** (le quattro sale movieplayer possono avere il giorno di riposo).

`pnpm scrape --dry --city=firenze` di sera: 5/6 (il Portico non aveva più spettacoli in giornata, movieplayer mostra solo oggi).
