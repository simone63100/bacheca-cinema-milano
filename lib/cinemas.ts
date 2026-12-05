import type { CityId } from "./cities";
import type { Cinema, CinemaId } from "./types";

export const CINEMAS: Cinema[] = [
  { id: "palestrina", called: "Il Palestrina", city: "milano", name: "Palestrina", lat: 45.4808, lng: 9.2152, url: "https://www.progettolumiere.it/palestrina/home.php", source: "https://www.progettolumiere.it/palestrina/home.php" },
  { id: "arlecchino", called: "L’Arlecchino", city: "milano", name: "Cineteca Arlecchino", lat: 45.4665, lng: 9.1966, url: "https://www.cinetecamilano.it/luogo/cineteca-milano-arlecchino/", source: "https://arlecchino.cinetecadimilano.18tickets.it/" },
  { id: "mic", called: "Il MIC", city: "milano", name: "Cineteca MIC", lat: 45.5196, lng: 9.2119, url: "https://www.cinetecamilano.it/luogo/cineteca-milano-mic/", source: "https://mic.cinetecadimilano.18tickets.it/" },
  { id: "godard", called: "Il Godard", city: "milano", name: "Cinema Godard", lat: 45.4446, lng: 9.2046, url: "https://www.fondazioneprada.org/cinema-godard/", source: "https://fondazioneprada.org/wp-content/uploads/CinemaGodard_programma.pdf" },
  { id: "anteo", called: "L’Anteo", city: "milano", name: "Anteo Palazzo del Cinema", lat: 45.4797, lng: 9.1865, url: "https://www.spaziocinema.info/", source: "https://anteo.spaziocinema.18tickets.it/" },
  { id: "citylife", called: "L’Anteo CityLife", city: "milano", name: "Anteo CityLife", lat: 45.4777, lng: 9.1563, url: "https://www.spaziocinema.info/", source: "https://citylife.spaziocinema.18tickets.it/" },
  { id: "colosseo", called: "Il Colosseo", city: "milano", name: "Colosseo", lat: 45.4578, lng: 9.2049, url: "https://www.ilregnodelcinema.com/colosseo/", source: "https://www.ilregnodelcinema.com/colosseo/" },
  { id: "beltrade", called: "Il Beltrade", city: "milano", name: "Beltrade", lat: 45.4972, lng: 9.2229, url: "https://bandhi.it/bah/beltrade/", source: "https://bandhi.it/bah/beltrade/wp-content/uploads/sites/2/beltrade.ics" },
  { id: "arcobaleno", called: "L’Arcobaleno", city: "milano", name: "Arcobaleno", lat: 45.4791, lng: 9.2056, url: "https://movieplayer.it/cinema/arcobaleno-filmcenter_759/", source: "https://movieplayer.it/cinema/arcobaleno-filmcenter_759/", todayOnly: true },
  { id: "cinemino", called: "Il Cinemino", city: "milano", name: "Cinemino", lat: 45.4532, lng: 9.2081, url: "https://www.ilcinemino.it/programmazione/", source: "https://www.ilcinemino.it/programmazione/" },
  { id: "ariosto", called: "L’Ariosto", city: "milano", name: "Ariosto", lat: 45.4693, lng: 9.1702, url: "https://www.spaziocinema.info/", source: "https://ariosto.spaziocinema.18tickets.it/" },
  { id: "centrale", called: "Il Centrale", city: "milano", name: "Centrale", lat: 45.4609, lng: 9.1847, url: "https://movieplayer.it/cinema/centrale_767/", source: "https://movieplayer.it/cinema/centrale_767/", todayOnly: true },
  { id: "mexico", called: "Il Mexico", city: "milano", name: "Mexico", lat: 45.4529, lng: 9.1607, url: "https://movieplayer.it/cinema/mexico_780/", source: "https://movieplayer.it/cinema/mexico_780/", todayOnly: true },
  // Wanted Clan: sala per soci (tessera), giovedì-domenica — refs/wanted-clan.md
  { id: "wanted", called: "Il Wanted Clan", city: "milano", name: "Wanted Clan", lat: 45.448, lng: 9.2217, url: "https://www.wantedcinema.eu/it/wanted-clan", source: "https://www.mailticket.it/manifestazione/0F46/wanted-clan-2026" },
  // Roma — sources and choices in refs/roma-ricognizione.md (2026-12-01)
  { id: "nuovo-olimpia", called: "Il Nuovo Olimpia", city: "roma", name: "Nuovo Olimpia", lat: 41.9028, lng: 12.479, url: "https://www.circuitocinema.com/cinema/nuovo-olimpia/", source: "https://nuovoolimpia.ccroma.18tickets.it/" },
  { id: "quattro-fontane", called: "Il Quattro Fontane", city: "roma", name: "Quattro Fontane", lat: 41.9013, lng: 12.492, url: "https://www.circuitocinema.com/cinema/quattro-fontane/", source: "https://quattrofontane.ccroma.18tickets.it/" },
  { id: "giulio-cesare", called: "Il Giulio Cesare", city: "roma", name: "Giulio Cesare", lat: 41.91, lng: 12.4604, url: "https://www.circuitocinema.com/cinema/giulio-cesare/", source: "https://giuliocesare.ccroma.18tickets.it/" },
  { id: "greenwich", called: "Il Greenwich", city: "roma", name: "Greenwich", lat: 41.8789, lng: 12.4741, url: "https://green.multisalagreenwichroma.com/", source: "https://green.multisalagreenwichroma.com/" },
  { id: "mignon", called: "Il Mignon", city: "roma", name: "Mignon", lat: 41.9117, lng: 12.4984, url: "https://mignon.multisalagreenwichroma.com/", source: "https://mignon.multisalagreenwichroma.com/" },
  { id: "troisi", called: "Il Troisi", city: "roma", name: "Cinema Troisi", lat: 41.8849, lng: 12.4716, url: "https://cinematroisi.it/", source: "https://cinematroisi.it/" },
  { id: "farnese", called: "Il Farnese", city: "roma", name: "Farnese", lat: 41.8952, lng: 12.4727, url: "https://www.cinemafarnese.it/", source: "https://www.cinemafarnese.it/" },
  { id: "nuovo-sacher", called: "Il Nuovo Sacher", city: "roma", name: "Nuovo Sacher", lat: 41.8845, lng: 12.4724, url: "https://movieplayer.it/cinema/nuovo-sacher_1265/", source: "https://movieplayer.it/cinema/nuovo-sacher_1265/", todayOnly: true },
  { id: "eden", called: "L’Eden", city: "roma", name: "Eden Film Center", lat: 41.9086, lng: 12.4688, url: "https://movieplayer.it/cinema/eden-film-center_1237/", source: "https://movieplayer.it/cinema/eden-film-center_1237/", todayOnly: true },
  { id: "intrastevere", called: "L’Intrastevere", city: "roma", name: "Intrastevere", lat: 41.8922, lng: 12.4686, url: "https://www.cinemadiroma.it/programmazione-cinema-intrastevere/", source: "https://movieplayer.it/cinema/intrastevere_1252/", todayOnly: true },
  { id: "tibur", called: "Il Tibur", city: "roma", name: "Tibur", lat: 41.8973, lng: 12.515, url: "https://www.cinemadiroma.it/programmazione-cinema-tibur/", source: "https://movieplayer.it/cinema/tibur_1279/", todayOnly: true },
  // Bologna — refs/bologna-ricognizione.md
  { id: "modernissimo-bo", called: "Il Modernissimo", city: "bologna", name: "Modernissimo", lat: 44.4943, lng: 11.3437, url: "https://cinetecadibologna.it/programmazione/", source: "https://modernissimo.cinetecabologna.18tickets.it/" },
  { id: "lumiere", called: "Il Lumière", city: "bologna", name: "Cinema Lumière", lat: 44.5023, lng: 11.3347, url: "https://cinetecadibologna.it/programmazione/", source: "https://lumiere.cinetecabologna.18tickets.it/" },
  { id: "cervi", called: "La Sala Cervi", city: "bologna", name: "Sala Cervi", lat: 44.4989, lng: 11.3369, url: "https://cinetecadibologna.it/programmazione/", source: "https://cervi.cinetecabologna.18tickets.it/" },
  { id: "fossolo", called: "Il Fossolo", city: "bologna", name: "Fossolo", lat: 44.4821, lng: 11.3878, url: "https://www.circuitocinema.com/cinema/cinema-fossolo-bologna/", source: "https://fossolo.ccroma.18tickets.it/" },
  { id: "medica", called: "Il Medica", city: "bologna", name: "Pop Up Cinema Medica", lat: 44.4959, lng: 11.3405, url: "https://popupcinema.18tickets.it/", source: "https://medica.popupcinema.18tickets.it/" },
  { id: "jolly", called: "Il Jolly", city: "bologna", name: "Pop Up Cinema Jolly", lat: 44.4971, lng: 11.3371, url: "https://popupcinema.18tickets.it/", source: "https://jolly.popupcinema.18tickets.it/" },
  { id: "arlecchino-bo", called: "L’Arlecchino", city: "bologna", name: "Pop Up Cinema Arlecchino", lat: 44.4994, lng: 11.3353, url: "https://popupcinema.18tickets.it/", source: "https://arlecchino.popupcinema.18tickets.it/" },
  { id: "odeon", called: "L’Odeon", city: "bologna", name: "Odeon", lat: 44.498, lng: 11.3493, url: "https://movieplayer.it/cinema/odeon_205/", source: "https://movieplayer.it/cinema/odeon_205/", todayOnly: true },
  { id: "rialto", called: "Il Rialto", city: "bologna", name: "Rialto Studio", lat: 44.4885, lng: 11.3491, url: "https://movieplayer.it/cinema/rialto-studio_209/", source: "https://movieplayer.it/cinema/rialto-studio_209/", todayOnly: true },
  { id: "roma-dessai", called: "Il Roma d’Essai", city: "bologna", name: "Roma d’Essai", lat: 44.4902, lng: 11.3558, url: "https://movieplayer.it/cinema/roma-d-essai_210/", source: "https://movieplayer.it/cinema/roma-d-essai_210/", todayOnly: true },
  { id: "europa", called: "L’Europa", city: "bologna", name: "Europa Cinema", lat: 44.4962, lng: 11.3313, url: "https://movieplayer.it/cinema/europa-cinema_192/", source: "https://movieplayer.it/cinema/europa-cinema_192/", todayOnly: true },
  { id: "chaplin", called: "Il Chaplin", city: "bologna", name: "Chaplin", lat: 44.4907, lng: 11.3311, url: "https://movieplayer.it/cinema/chaplin-ex-tiffany_191/", source: "https://movieplayer.it/cinema/chaplin-ex-tiffany_191/", todayOnly: true },
  { id: "bellinzona", called: "Il Bellinzona", city: "bologna", name: "Bellinzona d’Essai", lat: 44.4894, lng: 11.3255, url: "https://movieplayer.it/cinema/bellinzona-d-essai_188/", source: "https://movieplayer.it/cinema/bellinzona-d-essai_188/", todayOnly: true },
  { id: "galliera", called: "Il Galliera", city: "bologna", name: "Galliera", lat: 44.5078, lng: 11.3468, url: "https://www.cinemateatrogalliera.it/", source: "https://www.cinemateatrogalliera.it/" },
  // Napoli — refs/napoli-ricognizione.md
  { id: "metropolitan", called: "Il Metropolitan", city: "napoli", name: "Metropolitan", lat: 40.836, lng: 14.2429, url: "https://www.circuitocinema.com/cinema/metropolitan/", source: "https://metropolitan.ccroma.18tickets.it/" },
  { id: "modernissimo-na", called: "Il Modernissimo", city: "napoli", name: "Modernissimo", lat: 40.8477, lng: 14.2506, url: "https://movieplayer.it/cinema/modernissimo_891/", source: "https://movieplayer.it/cinema/modernissimo_891/", todayOnly: true },
  { id: "vittoria", called: "Il Vittoria", city: "napoli", name: "Vittoria", lat: 40.8529, lng: 14.2295, url: "https://movieplayer.it/cinema/vittoria_893/", source: "https://movieplayer.it/cinema/vittoria_893/", todayOnly: true },
  { id: "america-hall", called: "L’America Hall", city: "napoli", name: "America Hall", lat: 40.8457, lng: 14.2375, url: "https://america.cinemadinapoli.18tickets.it/", source: "https://movieplayer.it/cinema/america-hall_883/", todayOnly: true },
  { id: "filangieri", called: "Il Filangieri", city: "napoli", name: "Filangieri", lat: 40.8362, lng: 14.241, url: "https://filangieri.cinemadinapoli.18tickets.it/", source: "https://movieplayer.it/cinema/filangieri-multisala_887/", todayOnly: true },
  { id: "plaza", called: "Il Plaza", city: "napoli", name: "Plaza", lat: 40.8448, lng: 14.2326, url: "https://movieplayer.it/cinema/plaza-multisala_892/", source: "https://movieplayer.it/cinema/plaza-multisala_892/", todayOnly: true },
  // Torino — refs/torino-ricognizione.md
  { id: "massimo", called: "Il Massimo", city: "torino", name: "Cinema Massimo", lat: 45.0683, lng: 7.6925, url: "https://www.cinemamassimotorino.it/", source: "https://www.cinemamassimotorino.it/calendario/" },
  { id: "nazionale", called: "Il Nazionale", city: "torino", name: "Nazionale", lat: 45.0627, lng: 7.6834, url: "https://nazionale.cctorino.18tickets.it/", source: "https://nazionale.cctorino.18tickets.it/" },
  { id: "eliseo", called: "L’Eliseo", city: "torino", name: "Eliseo", lat: 45.0651, lng: 7.6501, url: "https://eliseo.cctorino.18tickets.it/", source: "https://eliseo.cctorino.18tickets.it/" },
  { id: "fratelli-marx", called: "Il Fratelli Marx", city: "torino", name: "Fratelli Marx", lat: 45.0725, lng: 7.7096, url: "https://fratellimarx.cctorino.18tickets.it/", source: "https://fratellimarx.cctorino.18tickets.it/" },
  { id: "due-giardini", called: "Il Due Giardini", city: "torino", name: "Due Giardini", lat: 45.0503, lng: 7.6423, url: "https://duegiardini.cctorino.18tickets.it/", source: "https://duegiardini.cctorino.18tickets.it/" },
  { id: "centrale-to", called: "Il Centrale", city: "torino", name: "Centrale Arthouse", lat: 45.0663, lng: 7.6851, url: "https://cinemacentrale.wordpress.com/", source: "https://movieplayer.it/cinema/centrale-arthouse-university-friendly_3011/", todayOnly: true },
  { id: "greenwich-to", called: "Il Greenwich Village", city: "torino", name: "Greenwich Village", lat: 45.067, lng: 7.6917, url: "https://movieplayer.it/cinema/greenwich-village_1448/", source: "https://movieplayer.it/cinema/greenwich-village_1448/", todayOnly: true },
  { id: "classico", called: "Il Classico", city: "torino", name: "Classico", lat: 45.0661, lng: 7.6944, url: "https://movieplayer.it/cinema/empire_1444/", source: "https://movieplayer.it/cinema/empire_1444/", todayOnly: true },
  // Firenze — refs/firenze-ricognizione.md
  { id: "lacompagnia", called: "La Compagnia", city: "firenze", name: "La Compagnia", lat: 43.7758, lng: 11.2569, url: "https://www.cinemalacompagnia.it/", source: "https://www.cinemalacompagnia.it/programma/" },
  { id: "alfieri", called: "Lo Spazio Alfieri", city: "firenze", name: "Spazio Alfieri", lat: 43.7709, lng: 11.2638, url: "https://www.spazioalfieri.it/", source: "https://www.spazioalfieri.it/" },
  { id: "fiorella", called: "Il Fiorella", city: "firenze", name: "Fiorella Atelier", lat: 43.7751, lng: 11.2886, url: "https://movieplayer.it/cinema/fiorella-atelier_443/", source: "https://movieplayer.it/cinema/fiorella-atelier_443/", todayOnly: true },
  { id: "flora", called: "Il Flora", city: "firenze", name: "Flora Atelier", lat: 43.7953, lng: 11.2406, url: "https://movieplayer.it/cinema/flora_444/", source: "https://movieplayer.it/cinema/flora_444/", todayOnly: true },
  { id: "principe", called: "Il Principe", city: "firenze", name: "Principe", lat: 43.7827, lng: 11.2627, url: "https://movieplayer.it/cinema/principe_454/", source: "https://movieplayer.it/cinema/principe_454/", todayOnly: true },
  { id: "portico", called: "Il Portico", city: "firenze", name: "Il Portico", lat: 43.7746, lng: 11.2782, url: "https://movieplayer.it/cinema/portico_453/", source: "https://movieplayer.it/cinema/portico_453/", todayOnly: true },
  // Venezia — refs/venezia-ricognizione.md
  { id: "giorgione", called: "Il Giorgione", city: "venezia", name: "Giorgione Movie d’Essai", lat: 45.4413, lng: 12.3374, url: "https://movieplayer.it/cinema/multisala-giorgione_1558/", source: "https://movieplayer.it/cinema/multisala-giorgione_1558/", todayOnly: true },
  { id: "rossini", called: "Il Rossini", city: "venezia", name: "Rossini", lat: 45.4352, lng: 12.3331, url: "https://movieplayer.it/cinema/multisala-rossini_2778/", source: "https://movieplayer.it/cinema/multisala-rossini_2778/", todayOnly: true },
  { id: "candiani", called: "Il Candiani", city: "venezia", name: "IMG Candiani", lat: 45.4946, lng: 12.24, url: "https://imgcinemas.it/", source: "https://movieplayer.it/cinema/img-cinemas-candiani_1560/", todayOnly: true },
  { id: "palazzo-ve", called: "Il Palazzo", city: "venezia", name: "IMG Palazzo", lat: 45.4956, lng: 12.2436, url: "https://imgcinemas.it/", source: "https://movieplayer.it/cinema/multisala-palazzo_1565/", todayOnly: true },
  // Verona — refs/verona-ricognizione.md
  { id: "fiume", called: "Il Fiume", city: "verona", name: "Cinema Fiume", lat: 45.4426, lng: 10.9769, url: "https://cinemafiume.it/cinema/cinema-fiume/", source: "https://cinemafiume.it/cinema/cinema-fiume/" },
  { id: "kappadue", called: "Il Kappadue", city: "verona", name: "Kappadue", lat: 45.4398, lng: 10.9815, url: "https://cinemafiume.it/cinema/cinema-kappadue/", source: "https://cinemafiume.it/cinema/cinema-kappadue/" },
  { id: "diamante", called: "Il Diamante", city: "verona", name: "Diamante", lat: 45.4203, lng: 10.9734, url: "https://cinemafiume.it/cinema/cinema-diamante/", source: "https://cinemafiume.it/cinema/cinema-diamante/" },
  { id: "pindemonte", called: "Il Pindemonte", city: "verona", name: "Pindemonte", lat: 45.4565, lng: 10.9817, url: "https://cinemafiume.it/cinema/cinema-pindemonte/", source: "https://cinemafiume.it/cinema/cinema-pindemonte/" },
  // Palermo — refs/palermo-ricognizione.md
  { id: "rouge-et-noir", called: "Il Rouge et Noir", city: "palermo", name: "Rouge et Noir", lat: 38.1198, lng: 13.3581, url: "https://rougeetnoirpalermo.18tickets.it/", source: "https://rougeetnoirpalermo.18tickets.it/" },
  { id: "lux-pa", called: "Il Lux", city: "palermo", name: "Cineteatro Lux", lat: 38.1396, lng: 13.3443, url: "https://movieplayer.it/cinema/lux_983/", source: "https://movieplayer.it/cinema/lux_983/", todayOnly: true },
  { id: "tiffany", called: "Il Tiffany", city: "palermo", name: "Cityplex Tiffany", lat: 38.1416, lng: 13.3409, url: "https://movieplayer.it/cinema/tiffany_990/", source: "https://movieplayer.it/cinema/tiffany_990/", todayOnly: true },
  { id: "gaudium", called: "Il Gaudium", city: "palermo", name: "Gaudium", lat: 38.1305, lng: 13.3451, url: "https://movieplayer.it/cinema/gaudium_976/", source: "https://movieplayer.it/cinema/gaudium_976/", todayOnly: true },
  { id: "ariston-pa", called: "L’Ariston", city: "palermo", name: "Ariston", lat: 38.1368, lng: 13.3455, url: "https://movieplayer.it/cinema/ariston_967/", source: "https://movieplayer.it/cinema/ariston_967/", todayOnly: true },
  {
    id: "cinemateca-bogota", called: "La Cinemateca",
    city: "bogota",
    name: "Cinemateca de Bogotá",
    lat: 4.6107,
    lng: -74.0691,
    url: "https://cinematecadebogota.gov.co/agenda/11",
    source: "https://cinematecadebogota.gov.co/agenda/11",
  },
  {
    id: "cinecolombia-santafe", called: "Il Cine Colombia Santafé",
    city: "bogota",
    name: "Cine Colombia Santafé",
    lat: 4.7628,
    lng: -74.0463,
    url: "https://www.cinecolombia.com/cartelera/bogota/santa-fe-bogota",
    source: "https://www.cinecolombia.com/cartelera/bogota/santa-fe-bogota",
  },
];

export const cinemasIn = (city: CityId) => CINEMAS.filter((c) => c.city === city);

export const cinemaById = (id: CinemaId): Cinema => {
  const c = CINEMAS.find((x) => x.id === id);
  if (!c) throw new Error(`sala sconosciuta: ${id}`);
  return c;
};
