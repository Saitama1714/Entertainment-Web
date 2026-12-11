/*
 * Reine Logik für das Kinokarten-Album (Ziel 11): Jede Bewertung aus dem
 * IMDb-Import wird eine Eintrittskarte mit laufender Nummer (nach dem Tag der
 * Bewertung). Kartenart nach Note (Nutzerwahl 07.12.2026):
 *   10 → Premium-Karte · 9 → Farbkarte · 8 → E-Ticket · 7 und darunter → Thermo-Bon,
 *   bei 6 und darunter verblasst und zerknittert, je schlechter die Note, desto mehr.
 * Serien: dieselben Stufen als „Dauerkarte". Jubiläumskarten zur 100., 250.,
 * 500., 1.000. … Karte. Das Album hat je Monat mindestens eine Seite.
 * Die Oberfläche steht in ui/album.js.
 */
import { genresOf, titleKind } from "./movies-logic.js";

export const MILESTONES = [1, 100, 250, 500, 750, 1000, 1500, 2000, 2500, 3000, 4000, 5000];
/** Karten je Albumseite (höchstens 4, Anordnung je nach Anzahl in css/album.css). */
export const CARDS_PER_PAGE = 4; // Nutzerwahl 11.12.2026: höchstens 4, dafür groß

const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const WEEKDAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** "2025-02-03…" → {y, m, d} oder null. */
export function ratedDay(movie) {
  const match = String(movie?.dateRated || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) } : null;
}

/** Kartenart nach Note. */
export function cardStyle(rating) {
  if (rating >= 10) return "premium";
  if (rating === 9) return "farbe";
  if (rating === 8) return "eticket";
  return "bon";
}

/** Wie verblasst/zerknittert ein Bon ist: 0 (Note 7+) bis 6 (Note 1). */
export const wear = rating => Math.max(0, Math.min(6, 7 - rating));

/** Datum für die Karte: kurz „Sa 03.02.25", lang „Samstag, 3. Februar 2025". */
export function cardDate(day, long = false) {
  if (!day) return "";
  const date = new Date(day.y, day.m - 1, day.d);
  if (long) return `${["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"][date.getDay()]}, ${day.d}. ${MONTHS[day.m - 1]} ${day.y}`;
  return `${WEEKDAYS[date.getDay()]} ${String(day.d).padStart(2, "0")}.${String(day.m).padStart(2, "0")}.${String(day.y).slice(2)}`;
}

export const monthLabel = (y, m) => `${MONTHS[m - 1]} ${y}`;

/**
 * Alle Karten, älteste zuerst, mit laufender Nummer. Gleicher Tag: nach Titel.
 * @returns {{movie, day, rating, number, style, wear, series, jubilee}[]}
 */
export function albumCards(movies) {
  const rated = (movies || [])
    .map(movie => ({ movie, day: ratedDay(movie), rating: Number(movie.yourRating) || 0 }))
    .filter(entry => entry.day && entry.rating >= 1 && entry.rating <= 10 && titleKind(entry.movie) !== "game")
    .sort((a, b) => (a.day.y - b.day.y) || (a.day.m - b.day.m) || (a.day.d - b.day.d)
      || String(a.movie.title || "").localeCompare(String(b.movie.title || ""), "de"));
  const firstOfYear = new Set(), firstTen = rated.findIndex(entry => entry.rating === 10);
  rated.forEach((entry, index) => { if (!index || rated[index - 1].day.y !== entry.day.y) firstOfYear.add(index); });
  return rated.map((entry, index) => {
    const honors = jubileeHonors(index, entry, { firstOfYear: firstOfYear.has(index), firstTen: index === firstTen });
    return {
      ...entry,
      number: index + 1,
      style: cardStyle(entry.rating),
      wear: wear(entry.rating),
      series: titleKind(entry.movie) === "series",
      jubilee: honors.length > 0,
      honors,
    };
  });
}

/**
 * Anlässe für einen Rahmen mit Messingplakette (wichtigster zuerst): die erste Karte überhaupt,
 * Jubiläen (MILESTONES), die erste Karte jedes Jahres und die allererste 10
 * (Nutzerwahl 11.12.2026).
 * @returns {string[]} z. B. ["250. Karte", "Erste Karte 2025"]
 */
export function jubileeHonors(index, entry, { firstOfYear = false, firstTen = false } = {}) {
  const number = index + 1, honors = [];
  if (number === 1) honors.push("Erste Karte");
  else if (MILESTONES.includes(number)) honors.push(`${number.toLocaleString("de-DE")}. Karte`);
  if (firstOfYear && number !== 1) honors.push(`Erste Karte ${entry.day.y}`);
  if (firstTen) honors.push("Erste 10");
  return honors;
}

/* ---- Suche und Filter ----------------------------------------------------- */

export const emptyAlbumFilter = () => ({ query: "", year: "", min: 0, genre: "", kind: "" });

const norm = text => String(text || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");

/** Karten nach Suche (Titel, Originaltitel) und Filtern; die Nummern bleiben. */
export function filterCards(cards, filter = emptyAlbumFilter()) {
  const query = norm(filter.query).trim();
  return cards.filter(card => {
    if (query && !norm(`${card.movie.title} ${card.movie.originalTitle || ""}`).includes(query)) return false;
    if (filter.year && String(card.day.y) !== String(filter.year)) return false;
    if (filter.min && card.rating < Number(filter.min)) return false;
    if (filter.genre && !genresOf(card.movie).includes(filter.genre)) return false;
    if (filter.kind === "film" && card.series) return false;
    if (filter.kind === "series" && !card.series) return false;
    return true;
  });
}

/** Auswahl für die Filter: Jahre (neueste zuerst) und Genres (häufigste zuerst). */
export function albumFilterOptions(cards) {
  const years = [...new Set(cards.map(card => card.day.y))].sort((a, b) => b - a);
  const counts = new Map();
  for (const card of cards) for (const genre of genresOf(card.movie)) counts.set(genre, (counts.get(genre) || 0) + 1);
  const genres = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "de")).map(([genre]) => genre);
  return { years, genres };
}

/* ---- Seiten ---------------------------------------------------------------- */

/**
 * Albumseiten: je Monat mindestens eine Seite, volle Monate auf mehrere
 * verteilt („Februar 2025 · 2/3").
 * @returns {{y, m, label, part, parts, cards}[]}
 */
export function albumPages(cards, perPage = CARDS_PER_PAGE) {
  const pages = [];
  let i = 0;
  while (i < cards.length) {
    const { y, m } = cards[i].day;
    let j = i;
    while (j < cards.length && cards[j].day.y === y && cards[j].day.m === m) j++;
    const month = cards.slice(i, j);
    // Gleichmäßig verteilen (5 → 3 + 2 statt 4 + 1), damit keine Seite fast leer bleibt
    const parts = Math.ceil(month.length / perPage);
    let at = 0;
    for (let p = 0; p < parts; p++) {
      const size = Math.ceil((month.length - at) / (parts - p));
      pages.push({ y, m, label: monthLabel(y, m), part: p + 1, parts, cards: month.slice(at, at + size) });
      at += size;
    }
    i = j;
  }
  return pages;
}

/** Erste Seite eines Jahres (für die Sprungleiste), sonst -1. */
export const firstPageOfYear = (pages, year) => pages.findIndex(page => page.y === Number(year));

/** Kopfzeile: „734 Karten · 41 Höchstnoten · 96 Dauerkarten". */
export function albumSummary(cards) {
  const top = cards.filter(card => card.rating === 10).length;
  const series = cards.filter(card => card.series).length;
  return { total: cards.length, top, series };
}

/* ---- Kino-Jahrestag (Ziel 12) ---------------------------------------------- */

const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/**
 * Jahrestage für heute: Karten mit mindestens `min` Punkten (Nutzerwahl
 * 08.12.2026: nur Lieblingsfilme, 9 und 10), die an diesem Tag und Monat vor
 * ganzen Jahren bewertet wurden. Ein 29. Februar feiert in anderen Jahren am
 * 28. Februar. Reihenfolge: beste Note, dann der älteste Jahrestag.
 * @param {object[]} cards aus albumCards
 * @param {Date} [today]
 * @returns {{card: object, years: number}[]}
 */
export function anniversaries(cards, today = new Date(), { min = 9 } = {}) {
  const y = today.getFullYear(), m = today.getMonth() + 1, d = today.getDate();
  const matches = day => day.m === m && (day.d === d || (m === 2 && d === 28 && day.d === 29 && !isLeap(y)));
  return (cards || [])
    .filter(card => card.rating >= min && card.day.y < y && matches(card.day))
    .map(card => ({ card, years: y - card.day.y }))
    .sort((a, b) => (b.card.rating - a.card.rating) || (b.years - a.years) || (a.card.number - b.card.number));
}

/** „Heute vor einem Jahr" / „Heute vor 5 Jahren". */
export const anniversaryLabel = years => `Heute vor ${years === 1 ? "einem Jahr" : `${years} Jahren`}`;
