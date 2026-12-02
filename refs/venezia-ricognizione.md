# Venezia — ricognizione delle fonti e lancio

Data: 2026-12-02. Stesso metodo delle altre città.

## Tabella sale

| # | Sala | Indirizzo | Fonte | Riuso | Prova di oggi |
|---|---|---|---|---|---|
| 1 | **Giorgione Movie d'Essai** (circuito comunale) | Cannaregio 4612 | `https://movieplayer.it/cinema/multisala-giorgione_1558/` | **mp** | 2 proiezioni |
| 2 | **Rossini** (circuito comunale) | San Marco 3997/a | `https://movieplayer.it/cinema/multisala-rossini_2778/` | **mp** | 4 proiezioni |
| 3 | **IMG Candiani** | Piazzale Candiani 7, Mestre | `https://movieplayer.it/cinema/img-cinemas-candiani_1560/` | **mp** | 15 proiezioni |
| 4 | **IMG Palazzo** | Via Palazzo 29, Mestre | `https://movieplayer.it/cinema/multisala-palazzo_1565/` | **mp** | 6 proiezioni |

## Perché Venezia è la città più debole

- **Il Circuito Cinema comunale** (Giorgione, Rossini, Astra al Lido, Casa del Cinema) pubblica la programmazione su `comune.venezia.it` / `culturavenezia.it`, che stanno dietro **Incapsula** (challenge anti-bot): non si aggira. La sua istanza 18tickets `ccvenezia.18tickets.it` esiste ma è vuota.
- Resta **movieplayer**, che mostra solo il giorno corrente: le sale accumulano la settimana un giorno per volta.
- **IMG Cinemas** (Candiani e Palazzo, Mestre) ha un sito proprio (`imgcinemas.it`) con la settimana intera e i link WebTic per spettacolo: è il primo miglioramento possibile, un parser per due sale. Programmano anche film commerciali.

### Escluse

| Sala | Perché fuori |
|---|---|
| Astra (Lido), Dante (Mestre) | Zero orari su movieplayer oggi; il sito del circuito è dietro Incapsula. |
| Casa del Cinema (Palazzo Mocenigo) | Non su movieplayer, sito comunale dietro Incapsula. |

## Costruito (2026-12-02)

**Venezia v1 = 4 sale, zero parser nuovi**, tutte movieplayer. Soglia della run **2/4**.

`pnpm scrape --dry --city=venezia` di sera: 2/4 (Giorgione e Rossini avevano finito gli spettacoli della giornata).
