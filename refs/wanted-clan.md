# Wanted Clan (Milano) — fonte

Data: 2026-12-02. Richiesta di Alberto: aggiungere wantedcinema.eu tra le sale di Milano.

- **Cos'è.** Wanted Cinema è un distributore indipendente; il **Wanted Clan** è la sua sala allo **Spazio Tertulliano, Via Tertulliano 68** (Porta Romana / Lodi), dal giovedì alla domenica. **Accesso solo ai soci**: tessera 2026 da 5 €, si fa in sala in circa 5 minuti (Simone, 3 dic 2026; c'è anche il modulo sul sito). Biglietto 6,50 €.
- **Fonte.** Su `wantedcinema.eu/it/wanted-clan` la programmazione è un'immagine. Gli orari stanno su **Mailticket**: la pagina della rassegna `https://www.mailticket.it/manifestazione/0F46/wanted-clan-2026` elenca un film per riga (titolo, "di Regista", link `/spettacolo/<id>`), e ogni pagina film elenca le date (`.big-date`: "gio" / "03 dic" / "19:00", anno in `data-group="dic-2026"`).
- **Parser.** `scrapers/wanted.ts`: una GET per la rassegna e una per film (5 la settimana della prova), 700 ms fra l'una e l'altra. Il regista viene dalla rassegna.
- **Limite noto.** I titoli a data singola che Mailticket non ha ancora messo in vendita (oggi "Eternal" e "Mary Anning" il 5/12) hanno la pagina senza date: non compaiono finché non aprono le vendite.
- **Da decidere (UI).** La sala è riservata ai soci: la scheda dovrebbe dirlo, altrimenti chi arriva senza tessera resta fuori. Oggi la UI non ha un campo per questo.

Prova di oggi: 13 proiezioni, 3 film, 3–6 dicembre.
