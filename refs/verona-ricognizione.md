# Verona — ricognizione

Data: 2026-12-04. Richiesta di Alberto: due città al giorno dalla lista (`refs/citta-da-aggiungere.md`), oggi Verona e Palermo.

## Sale prese (4)

Le quattro sale d'essai del circuito di Vicolo Cere hanno un sito unico, `cinemafiume.it`, con una pagina per sala. Programma di circa due settimane, date senza anno, orari con `*` per la versione originale sottotitolata.

| id | sala | indirizzo | fonte |
|---|---|---|---|
| `fiume` | Cinema Fiume | Vicolo Cere 14 (San Zeno) | `cinemafiume.it/cinema/cinema-fiume/` |
| `kappadue` | Kappadue | Via Rosmini 1/b (San Zeno) | `cinemafiume.it/cinema/cinema-kappadue/` |
| `diamante` | Diamante | Via Zecchinato 5 (Golosine) | `cinemafiume.it/cinema/cinema-diamante/` |
| `pindemonte` | Pindemonte | Via Sabotino 2/b (Pindemonte) | `cinemafiume.it/cinema/cinema-pindemonte/` |

Parser: `scrapers/cinemafiume.ts`. Il titolo è il campo prima del genere e di "Regia :"; il titolo originale fra parentesi ("STORIE PARALLELE (Parallel tales)") resta fuori. "orari da definire" non diventa una proiezione.

Prova del 4 dicembre: 27 + 22 + 42 + 23 proiezioni, dal 5 dicembre a metà gennaio. Soglia della run: 3/4.

## Note

- **Cineforum.** Alcuni film (segnati "CINEFORUM 62° STAGIONE — Ingresso con tessera") sono riservati ai soci del cineforum. Entrano come le altre proiezioni: la UI oggi non ha un campo "solo soci" (stessa questione del Wanted Clan, `refs/wanted-clan.md`).
- **Fuori.** Multisala Rivoli (Piazza Bra, commerciale), Cinema Teatro Alcione (soprattutto teatro; biglietteria `ticket.cinebot.it/alcione/`, su Movieplayer 0 proiezioni), l'arena estiva del Fiume (solo d'estate).
