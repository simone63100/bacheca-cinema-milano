# Napoli — ricognizione delle fonti e lancio

Data: 2026-12-01. Metodo uguale a `refs/roma-ricognizione.md`: una GET dichiarata (`BijouxBot/1.0`) per pagina, niente challenge da aggirare, prova dei parser del repo sull'HTML di oggi.

## Tabella sale

| # | Sala | Indirizzo | Fonte | Formato | Riuso | Prova di oggi |
|---|---|---|---|---|---|---|
| 1 | **Metropolitan** (Circuito Cinema) | Via Chiaia 149 | `https://metropolitan.ccroma.18tickets.it/` | HTML 18tickets (stessa istanza di Roma) | **18t** | 61 proiezioni, 12 giorni |
| 2 | **Modernissimo** | Via Cisterna dell'Olio 49 | `https://movieplayer.it/cinema/modernissimo_891/` | movieplayer | **mp** | 13 proiezioni |
| 3 | **Vittoria** | Via M. De Vito Piscicelli 8, Arenella | `https://movieplayer.it/cinema/vittoria_893/` | movieplayer | **mp** | 12 proiezioni |
| 4 | **America Hall** | Via Tito Angelini 21, Vomero | `https://movieplayer.it/cinema/america-hall_883/` | movieplayer | **mp** | 6 proiezioni |
| 5 | **Filangieri** | Via Filangieri 43, Chiaia | `https://movieplayer.it/cinema/filangieri-multisala_887/` | movieplayer | **mp** | 9 proiezioni |
| 6 | **Plaza** | Via Kerbaker 85, Vomero | `https://movieplayer.it/cinema/plaza-multisala_892/` | movieplayer | **mp** | 8 proiezioni |

Note sulle fonti:
- America Hall e Filangieri hanno anche un 18tickets (`america.cinemadinapoli.18tickets.it`, `filangieri.cinemadinapoli.18tickets.it`), ma oggi la home mostra meno film di movieplayer (3 contro 6, 2 contro 9). Si legge movieplayer, mentre il link pubblico della sala punta al 18tickets, dove si comprano i biglietti. Da ricontrollare: se il 18tickets si riempie, conviene passare lì, che dà più giorni.
- Il sito del Filangieri (`cinemafilangieri.it`) è fermo al dicembre 2024. `modernissimo.it` è un dominio parcheggiato.
- Nessuna sala ha mostrato challenge o CAPTCHA.

### Escluse

| Sala | Perché fuori |
|---|---|
| Academy Astra (Università, Via Mezzocannone) | Oggi nessun orario su movieplayer e `astra.unina.it` non risponde. Programma rassegne universitarie: da ricontrollare. |
| Delle Palme, Posillipo, Acacia | Nessun orario su movieplayer. |
| La Perla (Agnano), Pierrot (Ponticelli) | Periferia, programmazione commerciale. |
| The Space | Multisala commerciale. |

## Costruito (2026-12-01)

**Napoli v1 = 6 sale, zero parser nuovi**: 1 su `_18tickets` e 5 su `_movieplayer`. Il Modernissimo ha id `modernissimo-na`: esiste anche a Bologna.

Il rischio è la dipendenza da movieplayer, che mostra solo il giorno corrente: 5 sale su 6 accumulano la settimana un giorno per volta, e una sala chiusa per il giorno di riposo risulta "0 proiezioni". Per questo la soglia della run è **4/6**.

`pnpm scrape --dry --city=napoli` di oggi: **6/6**.

## Esiste già un servizio così per Napoli?

No. Ci sono solo movieplayer, MyMovies e ComingSoon, una sala per volta, e il sito di Circuito Cinema per il Metropolitan. A Napoli le sale d'essai sono poche e sparse tra Chiaia, Vomero e centro storico: la bacheca serve, ma la città resta piccola rispetto a Milano, Roma e Bologna.
