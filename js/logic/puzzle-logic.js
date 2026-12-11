/*
 * Reine Logik für das Cover-Puzzle (Ziel 9): Ein Cover aus der Kinothek ist
 * erst unkenntlich und wird in fünf Stufen klarer. Du rätst frei (Vorschläge
 * aus der Kinothek); nach zwei Fehlversuchen oder auf Wunsch gibt es vier
 * Titel zur Wahl. Punkte 5 bis 1 je nach Stufe, mit Auswahl höchstens 2.
 * Die Oberfläche steht in ui/cover-puzzle.js.
 */
import { normTitle, isFilm, sameFamily, shuffle } from "./quiz-logic.js";

/** Stufen des Aufdeckens (0 = am wenigsten zu sehen). */
export const PUZZLE_STAGES = 5;
/** Fehlversuche beim freien Raten, bevor vier Titel zur Wahl kommen. */
export const FREE_MISSES = 2;
/** Mit vier Titeln zur Wahl gibt es höchstens so viele Punkte. */
export const CHOICE_MAX_POINTS = 2;

/** Arten des Aufdeckens (Einstellung puzzleReveal). */
export const PUZZLE_REVEALS = [
  { value: "tiles", label: "Kacheln fallen weg" },
  { value: "blur", label: "Unschärfe nimmt ab" },
  { value: "pixel", label: "Pixel werden feiner" },
];
export const DEFAULT_PUZZLE_REVEAL = "tiles";
export const readReveal = value => (PUZZLE_REVEALS.some(r => r.value === value) ? value : DEFAULT_PUZZLE_REVEAL);

/** Punkte für eine richtige Antwort auf Stufe `stage` (0–4), ggf. mit Auswahl. */
export function pointsFor(stage, withChoices = false) {
  const points = Math.max(1, PUZZLE_STAGES - stage);
  return withChoices ? Math.min(points, CHOICE_MAX_POINTS) : points;
}

/** Wie stark jede Stufe verdeckt, je Art (UI rechnet daraus Kacheln, Unschärfe, Pixelgröße). */
export const REVEAL_LEVELS = {
  tiles: [3, 7, 11, 15, 19],          // sichtbare Kacheln von 24 (4 × 6)
  blur: [0.09, 0.055, 0.032, 0.017, 0.008], // Unschärfe als Anteil der Cover-Breite
  pixel: [5, 8, 12, 18, 28],          // Blöcke über die Breite
};

/**
 * Reihenfolge, in der die 24 Kacheln (4 Spalten × 6 Reihen) wegfallen:
 * zufällig, aber oberste und unterste Reihe (dort steht meist der Titel)
 * eher zuletzt.
 */
export function tileOrder(random = Math.random, cols = 4, rows = 6) {
  return [...Array(cols * rows).keys()]
    .map(i => {
      const row = Math.floor(i / cols);
      const edge = row === 0 || row === rows - 1 ? 1.1 : 0;
      return { i, score: random() + edge };
    })
    .sort((a, b) => a.score - b.score)
    .map(t => t.i);
}

/** Titel, die ins Puzzle kommen: alles mit Cover (ganze Kinothek). */
export const puzzlePool = movies => movies.filter(movie => movie && movie.cover);

/**
 * Nächstes Cover: zufällig, aber keins aus den zuletzt gespielten.
 * @param {object[]} pool
 * @param {string[]} recent - IDs der zuletzt gespielten (neueste zuletzt).
 * @returns {{ movie: object|null, recent: string[] }}
 */
export function nextPuzzle(pool, recent = [], random = Math.random) {
  if (!pool.length) return { movie: null, recent: [] };
  const keep = Math.min(150, Math.floor(pool.length * 0.6));
  const recentSet = new Set(recent.slice(-keep));
  const fresh = pool.filter(movie => !recentSet.has(movie.id));
  const from = fresh.length ? fresh : pool;
  const movie = from[Math.floor(random() * from.length)];
  return { movie, recent: [...recent.filter(id => id !== movie.id), movie.id].slice(-keep || -1) };
}

const decade = year => Math.floor(Number(year || 0) / 10);
const genreSet = movie => new Set(String(movie.genre || "").split(/,\s*/).filter(Boolean));

/**
 * Drei Titel zur Wahl neben dem richtigen: gleiche Art (Film/Serie),
 * am liebsten gleiches Jahrzehnt und Genre, nie aus derselben Reihe, nie ein
 * Titel, den du schon falsch geraten hast.
 */
export function puzzleChoices(movies, answer, { random = Math.random, exclude = [] } = {}) {
  const family = sameFamily(answer);
  const film = isFilm(answer);
  const genres = genreSet(answer);
  const seen = new Set([normTitle(answer.originalTitle || answer.title), ...exclude.map(m => normTitle(m.originalTitle || m.title))]);
  const scored = movies
    .filter(movie => movie.id !== answer.id && isFilm(movie) === film && !family(movie))
    .map(movie => {
      let score = random() * 1.5;
      if (decade(movie.year) === decade(answer.year)) score += 3;
      else if (Math.abs(decade(movie.year) - decade(answer.year)) === 1) score += 1;
      score += Math.min(2, [...genreSet(movie)].filter(g => genres.has(g)).length) * 1.5;
      return { movie, score };
    })
    .sort((a, b) => b.score - a.score);
  const picks = [];
  for (const { movie } of scored) {
    const key = normTitle(movie.originalTitle || movie.title);
    if (seen.has(key)) continue;
    seen.add(key);
    picks.push(movie);
    if (picks.length === 3) break;
  }
  return shuffle([answer, ...picks], random);
}

/**
 * Vorschläge beim freien Raten: Titel der Kinothek, deren deutscher oder
 * Originaltitel die Eingabe enthält - Treffer am Anfang zuerst.
 */
export function guessSuggestions(movies, query, limit = 6) {
  const key = normTitle(query);
  if (key.length < 2) return [];
  const hits = [];
  for (const movie of movies) {
    const keys = [normTitle(movie.title), normTitle(movie.originalTitle)].filter(Boolean);
    let best = Infinity;
    for (const k of keys) {
      const at = k.indexOf(key);
      if (at === 0) best = Math.min(best, 0);
      else if (at > 0) best = Math.min(best, 1);
    }
    if (best < Infinity) hits.push({ movie, rank: best, len: keys[0]?.length || 99 });
  }
  return hits.sort((a, b) => a.rank - b.rank || a.len - b.len).slice(0, limit).map(h => h.movie);
}

/** Zählt ein Tipp als richtig? Derselbe Eintrag oder gleicher Titel im gleichen Jahr (doppelte Einträge). */
export function isRightGuess(answer, guess) {
  if (!answer || !guess) return false;
  if (answer.id === guess.id) return true;
  const a = [normTitle(answer.title), normTitle(answer.originalTitle)].filter(Boolean);
  const g = [normTitle(guess.title), normTitle(guess.originalTitle)].filter(Boolean);
  return String(answer.year || "") === String(guess.year || "") && a.some(k => g.includes(k));
}

/* ---- Spielstand -------------------------------------------------------- */

export const emptyPuzzleStats = () => ({ played: 0, solved: 0, points: 0, streak: 0, best: 0 });

/** Spielstand nach einem Cover. */
export function scorePuzzle(stats, solved, points = 0) {
  const base = { ...emptyPuzzleStats(), ...(stats || {}) };
  const streak = solved ? base.streak + 1 : 0;
  return { played: base.played + 1, solved: base.solved + (solved ? 1 : 0), points: base.points + (solved ? points : 0), streak, best: Math.max(base.best, streak) };
}

/** Texte für die Leiste. */
export function puzzleStatsLine(stats) {
  const s = { ...emptyPuzzleStats(), ...(stats || {}) };
  return { points: `${s.points} ${s.points === 1 ? "Punkt" : "Punkte"}`, solved: `${s.solved} von ${s.played} gelöst`, streak: `Serie ${s.streak}`, best: `Rekord ${s.best}` };
}
