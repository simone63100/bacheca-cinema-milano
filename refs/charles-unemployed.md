# Reference di Simone — @charles.unemployed (letta il 2026-11-29)

Non è un portfolio di siti: è un creator che pubblica **regole di design contro l'aria "vibecodata"** (liste di regole nelle didascalie, esempi nei reel). Quindi non si copia un look, si prendono regole e si misura Bijoux contro di esse. Letti: "20 AI Design Slop Indicators", "10 Niche Typography/Animation/Design Hacks", la serie sul colore d'accento (60/30/10, "il tuo accento è già nel prodotto"), "How to unslop your designs".

## Diagnosi di Bijoux oggi, contro la sua lista dei 20 segni di slop
La sua tesi (didascalia del reel): un segno da solo va bene, è la **somma** che fa slop. Bijoux ne somma quattro:

| segno (n. nella sua lista) | dove sta in Bijoux | perché pesa |
|---|---|---|
| 11. alone sfocato dietro l'hero | `.glow`, radiale al 34% dietro la locandina | è l'effetto che fa "AI" per primo; sul telefono non si vede nemmeno (lo dice già `TODO.md`) |
| 2. puntini tra le parole | `21:00  ·  23:15`, "Lun 30 · 21:00", il punto arancio sotto la vista attiva | il punto in mezzo sostituisce una gerarchia che non c'è |
| 7. tutto in una card | il pannello orari è un rettangolo grigio flottante con raggio 6px e mezzo schermo vuoto | la card c'è perché è il default, non perché raggruppa qualcosa che lo sfondo non raggruppa già |
| 13. bordo sinistro colorato | `.ok` in `/account` (filetto arancio a sinistra) | segno citato testualmente |
| (commento con 7 mila like) "fondo nero e accento arancio" | tutta la palette `#0d0c0b` + `#f08a1f` | è anche il default n. 2 della skill frontend-design: quasi-nero con un solo accento acceso |

Resto della lista già pulito: niente crema, niente parola in corsivo nel titolo, niente sparkle, niente pillole sopra il titolo, niente numerazioni, niente card a tre icone, niente dithering.

## Cosa prendere

### Colore — "l'accento è già nel prodotto" (reel della serie accent)
- **Regola:** nei suoi esempi la palette non si sceglie, si **estrae dal soggetto** (la foto del prodotto dà fondo, secondario e accento) e si distribuisce **60/30/10**: 60 fondo, 30 superfici e testo secondario, 10 accento.
- **Perché vale per Bijoux:** il prodotto di Bijoux sono le locandine, e il loro colore lo calcoliamo già (`films.accent`, `lib/accent.ts`). Oggi però lo usiamo nel modo peggiore: come alone sfocato (segno 11), mentre l'interfaccia resta arancio fisso. La mossa giusta è il contrario: l'accento della locandina guida il 10% dell'interfaccia (riga selezionata, giorno scelto, urgenza, focus) e un **tono** dello stesso colore entra nel 60% (il fondo vira appena verso la locandina), senza nessun blob.
- **OKLCH, non HSL** (dalle "design rules"): il colore estratto cambia luminosità da film a film; in OKLCH si può fissare la luminosità (es. `oklch(from var(--accent) 0.78 c h)` per il testo, `0.17 0.02 h` per il fondo) e avere contrasto AA garantito qualunque sia la locandina. In HSL non è vero.

### Tipografia (dalle "typography rules")
- **Tab con larghezza riservata al grassetto:** le viste in basso cambiano peso senza spostare le vicine (`::after` con `attr(data-text)` nascosto). Oggi il punto sotto la vista attiva compensa: si toglie il punto, si usa il peso.
- **`text-underline-offset: 0.2em`** sui link (Trailer, Letterboxd, Biglietti): oggi 3px fissi, la sottolineatura tocca la "g" di "Biglietti" e "Letterboxd".
- **Titoli con `clamp()`** invece del salto 28→36px a 900px.
- **Sigle in `all-small-caps`** invece del maiuscolo: "v.o." può diventare VO in maiuscoletto vero, che non urla come il maiuscolo e non è il maiuscoletto spaziato che abbiamo già tolto.
- **Virgolette curve** ovunque ("film d'essai" ha l'apostrofo dritto nei testi).
- **Titoli tagliati a due righe** (`line-clamp: 2`) nella didascalia sotto la Cover Flow: un titolo lungo oggi spinge su la locandina.
- **`text-box-trim`** su etichette e bottoni, così "Entra" sta davvero al centro del bottone.

### Superfici e profondità
- **Al buio la profondità si fa con superfici più chiare, non con le ombre** (le ombre sul nero non si vedono). Il `box-shadow` della locandina centrale si toglie; i livelli diventano fondo, superficie +1, superficie +2 nella stessa tinta.
- **Bordi in alpha** (`rgb(... / 0.12)`), già fatto in parte con `--line`: da estendere a tutti i filetti, che così prendono la tinta del fondo che cambia.
- **Raggi annidati:** raggio interno = esterno − padding. Oggi pannello 6px e riga piena senza raggio: la riga arancio tocca i bordi della card.
- **Bordi sfumati nei caroselli** con `mask` lineare: la fila delle sale in "Per sala" lo fa già, la Cover Flow no (le laterali escono tagliate di netto).

### Movimento (dalle "animation rules")
- **Pressione:** `scale(0.97)` in 150ms ease-out su ogni bottone (oggi nessun feedback al tap).
- **Ingressi da 0.97 e opacità 0**, mai da zero: il pannello oggi entra ruotando di 90°, che è il gesto dell'iPod ed è da tenere, ma il foglio impostazioni può entrare così.
- **Caroselli con resistenza oltre i bordi** e ritorno a molla: la Cover Flow oggi si ferma secca al primo e all'ultimo film.
- **Swipe che passa la velocità a una molla** invece di una transizione a durata fissa.
- **Step con direzione:** cambiando giorno in "Per sala" la lista scorre nel verso del giorno scelto invece di sostituirsi.
- **Solo `transform` e `opacity`**, già rispettato.

## Cosa NON prendere
- Il suo formato (reel con testo grande sopra un video) e i siti-esempio generati con AI dei suoi post: sono landing di prodotto, non un'interfaccia d'uso.
- Le librerie WebGL dei post "GitHub libraries": per una bacheca di orari sono rumore.
- Gli esempi "aquarium / butterfly / matcha" della serie accent sono hero da landing; da lì si prende solo il metodo dell'estrazione del colore.

## Default da evitare (nominati, da controllare sul render)
Quasi-nero con un solo accento fisso; alone o gradiente radiale dietro il soggetto; card flottante con raggio unico e mezzo schermo vuoto; puntini fra le parole; punto colorato come indicatore di stato; bordo sinistro colorato; maiuscolo o maiuscoletto spaziato per etichette; label in monospace; corsivo su una parola; bottoni a pillola; ombra morbida sotto ogni superficie; Fraunces con SOFT 100 (la morbidezza "Wes Anderson" che era della direzione Mendl's); Inter, Geist, Instrument Serif; frecce "→" nei link; copy in frasi corte a effetto.
