# Torino — ricognizione delle fonti e lancio

Data: 2026-12-02. Metodo uguale a `refs/roma-ricognizione.md`: una GET dichiarata (`BijouxBot/1.0`) per pagina, niente challenge da aggirare, prova dei parser del repo sull'HTML di oggi. Elenco di partenza: le sale del circuito AIACE (abbonamento "14": Massimo, Eliseo, Nazionale, Romano, Centrale, Due Giardini, Fratelli Marx), la lista di guidatorino.com e la pagina Torino di movieplayer.

## Tabella sale

Legenda riuso: **18t** = `scrapers/_18tickets.ts` · **mp** = `scrapers/_movieplayer.ts` (solo oggi) · **nuovo** = parser scritto per Torino.

| # | Sala | Indirizzo | Fonte | Formato | Riuso | Prova di oggi |
|---|---|---|---|---|---|---|
| 1 | **Cinema Massimo** (Museo Nazionale del Cinema), 3 sale | Via Verdi 18 | `https://www.cinemamassimotorino.it/calendario/` | HTML WordPress a colonne: `.cm-calendar-day` con `.cm-day-title` ("Gio 3 Dic", senza anno), `.cm-movie-orario` ("15:45 - Sala Tre"), badge `.cm-badge-vo` | **nuovo** (`scrapers/massimo.ts`, piccolo) | 48 proiezioni, 7 giorni |
| 2 | **Nazionale** | Via Pomba 7 | `https://nazionale.cctorino.18tickets.it/` | HTML 18tickets | **18t** | 98 proiezioni, 8 giorni |
| 3 | **Eliseo** | Via Monginevro 42, Cenisia | `https://eliseo.cctorino.18tickets.it/` | HTML 18tickets | **18t** | 69 proiezioni, 8 giorni |
| 4 | **Fratelli Marx** | Corso Belgio 53, Vanchiglietta | `https://fratellimarx.cctorino.18tickets.it/` | HTML 18tickets | **18t** | 70 proiezioni, 10 giorni |
| 5 | **Due Giardini** | Via Monfalcone 62, Santa Rita | `https://duegiardini.cctorino.18tickets.it/` | HTML 18tickets | **18t** | 48 proiezioni, 9 giorni |
| 6 | **Centrale Arthouse** (solo V.O. sottotitolata) | Via Carlo Alberto 27 | `https://movieplayer.it/cinema/centrale-arthouse-university-friendly_3011/` | movieplayer | **mp** | 1 proiezione |
| 7 | **Greenwich Village** | Via Po 30 | `https://movieplayer.it/cinema/greenwich-village_1448/` | movieplayer | **mp** | 11 proiezioni |
| 8 | **Classico** | Piazza Vittorio Veneto 5 | `https://movieplayer.it/cinema/empire_1444/` (su movieplayer si chiama ancora "empire") | movieplayer | **mp** | 3 proiezioni |

Note sulle fonti:
- `cctorino.18tickets.it` è l'istanza 18tickets che raggruppa Eliseo, Romano, Nazionale, Fratelli Marx e Due Giardini: stesso template di Roma e Bologna, parser riusato tale e quale.
- Su movieplayer Massimo, Romano, Fratelli Marx, Due Giardini "vecchio" e Centrale "vecchio" risultano a 0: per le sale che hanno una fonte propria si legge quella.
- Il Centrale vende su WebTic (SPA, niente HTML da leggere) e pubblica la programmazione come post WordPress settimanale (`cinemacentrale.wordpress.com`, "MER 2 – 15:00"). Per ora movieplayer; se il Centrale resta fermo a 1 proiezione al giorno, il post WordPress è il passo successivo, sullo stile di `galliera.ts`.
- `circuitocinematorino.com`, `vogliadicinema.it`, `cinemaromano.it`, `cinemanazionale.it` non rispondono o sono parcheggiati.
- Nessuna sala ha mostrato challenge o CAPTCHA (il `captcha` del Massimo è nel form newsletter).

### Escluse

| Sala | Perché fuori |
|---|---|
| **Romano** (Galleria Subalpina) | Oggi zero film su 18tickets ("prevendite aperte" senza titoli) e su movieplayer: il TFF è finito il 29/11. È sala d'essai centrale: rientra appena la sua pagina `romano.cctorino.18tickets.it` torna a riempirsi (basta `t18("romano")` più una fixture). |
| Baretti | Cineteatro con rassegne (Portofranco, Mercredi Français): la home elenca titoli e date senza orari. Da rivedere. |
| Agnelli | Cineteatro parrocchiale, WebTic, programmazione mista. |
| Ambrosio Cinecafè | Nessun orario su movieplayer, nessun sito trovato. |
| Lux, Ideal, Reposi, Massaua, The Space, UCI | Programmazione commerciale. |

## Costruito (2026-12-02)

**Torino v1 = 8 sale, 1 parser nuovo** (`massimo.ts`): 4 su `_18tickets`, 3 su `_movieplayer`. Ids con suffisso dove il nome esiste già altrove: `centrale-to` (c'è il Centrale di Milano), `greenwich-to` (c'è il Greenwich di Roma).

Soglia della run **6/8**: le tre sale movieplayer possono dare 0 nel giorno di riposo.

`pnpm scrape --dry --city=torino` di oggi: **8/8**.

## Esiste già un servizio così per Torino?

No. AIACE Torino pubblica le rassegne del circuito, ma non una bacheca degli orari di tutte le sale; restano movieplayer, MyMovies e i siti delle singole sale.
