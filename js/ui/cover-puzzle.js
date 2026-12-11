import { escapeHtml, reducedMotion } from "../utils/dom.js";
import { saveDashboardData } from "../storage.js";
import { localCoverUrl } from "../cover-store.js";
import { confettiBurst } from "./confetti.js";
import {
  PUZZLE_STAGES, FREE_MISSES, CHOICE_MAX_POINTS, REVEAL_LEVELS, readReveal, pointsFor, tileOrder, puzzlePool, nextPuzzle,
  puzzleChoices, guessSuggestions, isRightGuess, emptyPuzzleStats, scorePuzzle, puzzleStatsLine,
} from "../logic/puzzle-logic.js";

/*
 * Cover-Puzzle (Ziel 9), eigener Saal unter Entertainment, nur Dashboard.
 * Bühne wie der Quizabend (css/quiz.css: Samtvorhang, Messing, Scheinwerfer,
 * Konfetti), eigenes Layout in css/cover-puzzle.css: links das Cover im
 * Messingrahmen, rechts der Programmzettel mit Punkte-Birnen, Eingabe mit
 * Vorschlägen, Fehlversuchen und - nach zwei Fehlversuchen oder auf Wunsch -
 * vier Titeln zur Wahl.
 * Aufdecken in fünf Stufen, Art aus den Einstellungen (puzzleReveal):
 * Kacheln (CSS, oberste/unterste Reihe zuletzt), Unschärfe (CSS-Filter) oder
 * Pixel (Canvas). Ein Fehlversuch deckt die nächste Stufe auf.
 */

const RECENT_KEY = "dashboard:puzzle-recent";
const WRONG_DELAY = 1700;
const COLS = 4, ROWS = 6;

const readRecent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]") || []; } catch { return []; } };
const writeRecent = list => { try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch { /* egal */ } };

const preload = (src, ms = 5000) => new Promise(resolve => {
  if (!src) return resolve(null);
  const img = new Image();
  const timer = setTimeout(() => resolve(null), ms);
  img.onload = () => { clearTimeout(timer); resolve(img.naturalWidth > 0 ? img : null); };
  img.onerror = () => { clearTimeout(timer); resolve(null); };
  img.src = src;
});

const LAMP = side => `<span class="qq-lamp qq-lamp-${side}"><span class="qq-lamp-head"><span class="qq-beam"></span>
  <svg viewBox="0 0 20 26" focusable="false"><rect x="4" y="4" width="12" height="17" rx="2.5" class="qq-lamp-body"/><rect x="5.5" y="21" width="9" height="3" rx="1" class="qq-lamp-body"/><ellipse cx="10" cy="4.2" rx="6" ry="2" class="qq-lamp-lens"/></svg></span>
  <svg class="qq-lamp-yoke" viewBox="0 0 26 14" focusable="false"><path d="M3 2 V9 H23 V2" fill="none"/><rect x="9" y="9" width="8" height="4" rx="1"/></svg></span>`;

const label = movie => `${escapeHtml(movie.title || movie.originalTitle)}${movie.year ? ` <span>(${escapeHtml(movie.year)})</span>` : ""}`;

function statsHtml(stats) {
  const line = puzzleStatsLine(stats);
  return `<span class="qq-stat"><b>${escapeHtml(line.points)}</b></span><span class="qq-stat">${escapeHtml(line.solved)}</span><span class="qq-stat">${escapeHtml(line.streak)}</span><span class="qq-stat">${escapeHtml(line.best)}</span>`;
}

/**
 * Cover-Puzzle im Reiter (views/movies.html). Startet erst beim ersten Zeigen.
 * @param {HTMLElement} panel
 * @param {() => object} getState
 * @returns {{ show: () => void }}
 */
export function initCoverPuzzle(panel, getState) {
  const appState = () => getState();
  let round = null;   // { movie, src, stage, misses: [], choices: null, done, order }
  let cancelConfetti = () => {};
  let started = false;
  panel.classList.add("quiz-night", "is-inline", "cover-puzzle");
  panel.innerHTML = `
    <div class="qq-curtain qq-curtain-l" aria-hidden="true"></div><div class="qq-curtain qq-curtain-r" aria-hidden="true"></div>
    <div class="qq-stage cp-stage">
      <header class="qq-head"><p class="qq-eyebrow">Cover-Puzzle</p></header>
      <div class="cp-main">
        <div class="cp-poster">
          <div class="cp-frame" aria-label="Verdecktes Cover" role="img">
            <img class="cp-img" alt="" decoding="async">
            <canvas class="cp-pixels" aria-hidden="true"></canvas>
            <div class="cp-tiles" aria-hidden="true">${Array.from({ length: COLS * ROWS }, (_, i) => `<span class="cp-tile" data-i="${i}"></span>`).join("")}</div>
          </div>
          <span class="qq-lamps" aria-hidden="true">${LAMP("l")}${LAMP("r")}</span>
        </div>
        <div class="cp-side">
          <p class="qq-kicker">Welcher Film ist das?</p>
          <div class="cp-meter" aria-live="polite"><span class="cp-bulbs" aria-hidden="true">${Array.from({ length: PUZZLE_STAGES }, () => `<i></i>`).join("")}</span><span class="cp-worth"></span></div>
          <form class="cp-guess" autocomplete="off">
            <label class="visually-hidden" for="cp-input">Dein Tipp</label>
            <input id="cp-input" class="cp-input" type="search" placeholder="Titel eintippen …" role="combobox" aria-expanded="false" aria-controls="cp-suggest" aria-autocomplete="list">
            <ul id="cp-suggest" class="cp-suggest" role="listbox" hidden></ul>
          </form>
          <ul class="cp-misses" aria-label="Fehlversuche"></ul>
          <div class="cp-choices" role="group" aria-label="Vier Titel zur Wahl" hidden></div>
          <div class="cp-actions">
            <button class="cp-more" type="button">Weiter aufdecken</button>
            <button class="cp-offer" type="button">Vier Titel zeigen</button>
          </div>
          <p class="cp-rule">Jeder Fehlversuch deckt eine Stufe auf. Nach ${FREE_MISSES} Fehlversuchen kommen vier Titel zur Wahl – dann gibt es höchstens ${CHOICE_MAX_POINTS} Punkte.</p>
          <div class="qq-result cp-result" aria-live="polite"><p class="qq-verdict"></p><button class="qq-next" type="button" hidden>Nächstes Cover ▸</button></div>
        </div>
      </div>
      <footer class="qq-rail">
        <div class="qq-score"><div class="qq-stats" aria-label="Punkte und Serie">${statsHtml(appState().puzzleStats || emptyPuzzleStats())}</div>
        <div class="qq-reset"><button class="qq-reset-start" type="button">Statistik zurücksetzen</button></div></div>
      </footer>
    </div>
    <div class="qq-fx" aria-hidden="true"></div>`;
  const $p = selector => panel.querySelector(selector);
  const frame = $p(".cp-frame"), img = $p(".cp-img"), canvas = $p(".cp-pixels"), input = $p(".cp-input"), suggest = $p(".cp-suggest");

  /* ---- Aufdecken ------------------------------------------------------- */

  const reveal = () => readReveal(appState().puzzleReveal);

  function paint() {
    const r = round;
    if (!r) return;
    const kind = reveal();
    const level = r.done ? null : REVEAL_LEVELS[kind][Math.min(r.stage, PUZZLE_STAGES - 1)];
    panel.dataset.reveal = r.done ? "clear" : kind;
    // Kacheln: die ersten n der Reihenfolge sind weg
    const open = kind === "tiles" && level !== null ? new Set(r.order.slice(0, level)) : null;
    panel.querySelectorAll(".cp-tile").forEach(tile => tile.classList.toggle("is-open", !open || open.has(Number(tile.dataset.i))));
    // Unschärfe relativ zur Breite des Rahmens
    const width = frame.clientWidth || 300;
    frame.style.setProperty("--cp-blur", kind === "blur" && level !== null ? `${(level * width).toFixed(1)}px` : "0px");
    // Pixel: Canvas neu zeichnen
    if (kind === "pixel" && level !== null && r.image) drawPixels(r.image, level);
  }

  let fade = 0;
  function drawPixels(image, blocks) {
    const w = frame.clientWidth, h = frame.clientHeight;
    if (!w || !h) return;
    const dpr = devicePixelRatio || 1;
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    // Vorheriges Raster merken: Überblenden von alt nach neu, nie über das scharfe Bild
    // (früher blitzte beim Weiteraufdecken das Cover durch die halbtransparente Fläche)
    let prev = null;
    if (canvas.width === W && canvas.height === H && !reducedMotion()) {
      prev = document.createElement("canvas");
      prev.width = W; prev.height = H;
      prev.getContext("2d").drawImage(canvas, 0, 0);
    }
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    const cols = blocks, rows = Math.max(1, Math.round(blocks * h / w));
    const small = document.createElement("canvas");
    small.width = cols; small.height = rows;
    // „cover" wie object-fit: mittiger Ausschnitt im Seitenverhältnis des Rahmens
    const ir = image.naturalWidth / image.naturalHeight, fr = w / h;
    let sw = image.naturalWidth, sh = image.naturalHeight, sx = 0, sy = 0;
    if (ir > fr) { sw = sh * fr; sx = (image.naturalWidth - sw) / 2; } else { sh = sw / fr; sy = (image.naturalHeight - sh) / 2; }
    small.getContext("2d").drawImage(image, sx, sy, sw, sh, 0, 0, cols, rows);
    ctx.imageSmoothingEnabled = false;
    cancelAnimationFrame(fade);
    if (!prev) { ctx.drawImage(small, 0, 0, cols, rows, 0, 0, W, H); return; }
    const start = performance.now(), MS = 320;
    const step = now => {
      const t = Math.min(1, (now - start) / MS), e = 1 - (1 - t) ** 3;
      ctx.globalAlpha = 1; ctx.drawImage(prev, 0, 0);
      ctx.globalAlpha = e; ctx.drawImage(small, 0, 0, cols, rows, 0, 0, W, H);
      ctx.globalAlpha = 1;
      if (t < 1) fade = requestAnimationFrame(step);
    };
    step(start);
  }

  function renderMeter() {
    const r = round;
    const worth = r ? pointsFor(r.stage, !!r.choices) : 0;
    panel.querySelectorAll(".cp-bulbs i").forEach((bulb, i) => bulb.classList.toggle("is-on", !!r && !r.done && i < worth));
    $p(".cp-worth").textContent = !r ? "" : r.done ? "" : `Noch ${worth} ${worth === 1 ? "Punkt" : "Punkte"}`;
    const more = $p(".cp-more");
    more.textContent = r && r.stage >= PUZZLE_STAGES - 1 ? "Auflösen" : "Weiter aufdecken";
    more.disabled = !r || r.done;
    $p(".cp-offer").disabled = !r || r.done || !!r.choices;
    $p(".cp-offer").hidden = !!r?.choices;
  }

  /* ---- Runde ------------------------------------------------------------ */

  async function next() {
    panel.classList.add("is-loading");
    panel.classList.remove("is-reveal", "is-right", "is-wrong", "is-red");
    $p(".cp-poster").classList.remove("is-lit");
    $p(".qq-verdict").innerHTML = "";
    $p(".qq-next").hidden = true;
    $p(".qq-fx").innerHTML = "";
    const pool = puzzlePool(appState().movies || []);
    let movie = null, image = null, src = "", recent = readRecent();
    for (let tries = 0; tries < 6 && !image; tries++) {
      ({ movie, recent } = nextPuzzle(pool, recent));
      if (!movie) break;
      src = (await localCoverUrl(movie.cover)) || movie.cover;
      image = await preload(src);
    }
    writeRecent(recent);
    panel.classList.remove("is-loading");
    if (!movie || !image) {
      round = null;
      $p(".qq-verdict").textContent = pool.length ? "Die Cover lassen sich gerade nicht laden." : "In deiner Kinothek gibt es noch keine Titel mit Cover.";
      renderMeter();
      return;
    }
    round = { movie, src, image, stage: 0, misses: [], choices: null, done: false, order: tileOrder() };
    // Erst verdecken, dann das Bild einsetzen - nie ein Blitz des ganzen Covers
    panel.dataset.reveal = reveal();
    panel.classList.add("is-hiding");
    paint();
    img.src = src;
    requestAnimationFrame(() => panel.classList.remove("is-hiding"));
    $p(".cp-misses").innerHTML = "";
    $p(".cp-choices").hidden = true;
    $p(".cp-choices").innerHTML = "";
    $p(".cp-guess").hidden = false;
    input.value = "";
    closeSuggest();
    renderMeter();
    if (panel.contains(document.activeElement) || document.activeElement === document.body) input.focus({ preventScroll: true });
  }

  function uncover() {
    const r = round;
    if (!r || r.done) return;
    if (r.stage >= PUZZLE_STAGES - 1) return finish(false, null);
    r.stage++;
    paint();
    renderMeter();
  }

  function offerChoices() {
    const r = round;
    if (!r || r.done || r.choices) return;
    r.choices = puzzleChoices(appState().movies || [], r.movie, { exclude: r.misses });
    const box = $p(".cp-choices");
    box.innerHTML = r.choices.map((m, i) => `<button class="cp-choice" type="button" data-index="${i}"><kbd>${i + 1}</kbd><span>${label(m)}</span></button>`).join("");
    box.hidden = false;
    $p(".cp-guess").hidden = true;
    closeSuggest();
    renderMeter();
    box.querySelector(".cp-choice")?.focus({ preventScroll: true });
  }

  function guess(movie) {
    const r = round;
    if (!r || r.done || !movie) return;
    if (isRightGuess(r.movie, movie)) return finish(true, movie);
    if (r.choices) return finish(false, movie);
    r.misses.push(movie);
    $p(".cp-misses").insertAdjacentHTML("beforeend", `<li>${label(movie)}</li>`);
    input.value = "";
    closeSuggest();
    frame.animate?.([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-3px)" }, { transform: "none" }], 360);
    if (r.stage < PUZZLE_STAGES - 1) { r.stage++; paint(); }
    if (r.misses.length >= FREE_MISSES) offerChoices();
    renderMeter();
  }

  function finish(solved, chosen) {
    const r = round;
    r.done = true;
    const points = solved ? pointsFor(r.stage, !!r.choices) : 0;
    paint(); // ganz aufdecken
    panel.classList.add("is-reveal", solved ? "is-right" : "is-wrong");
    panel.querySelectorAll(".cp-choice").forEach(button => {
      const m = r.choices[button.dataset.index];
      button.disabled = true;
      button.classList.toggle("is-answer", m.id === r.movie.id);
      button.classList.toggle("is-chosen", chosen && m.id === chosen.id);
    });
    $p(".cp-guess").hidden = true;
    closeSuggest();
    raiseLamps();
    const state = appState();
    const stats = scorePuzzle(state.puzzleStats, solved, points);
    state.puzzleStats = stats;
    saveDashboardData({ puzzleStats: stats }).catch(() => {});
    $p(".qq-stats").innerHTML = statsHtml(stats);
    const link = ` <a class="qq-detail" href="movie.html?id=${encodeURIComponent(r.movie.id)}">Zur Detailseite</a>`;
    $p(".qq-verdict").innerHTML = solved
      ? `<b>Richtig! +${points}</b> ${label(r.movie)}${link}`
      : `<b>${chosen ? "Leider nein." : "Aufgelöst."}</b> Es war ${label(r.movie)}${link}`;
    if (solved) celebrate();
    else setTimeout(() => { if (round === r) panel.classList.add("is-red"); }, reducedMotion() ? 0 : WRONG_DELAY);
    renderMeter();
    const nextButton = $p(".qq-next");
    nextButton.hidden = false;
    nextButton.focus({ preventScroll: true });
  }

  /* Die beiden Scheinwerfer unter dem Cover schwenken hoch und leuchten es an */
  function raiseLamps() {
    const poster = $p(".cp-poster");
    const box = frame.getBoundingClientRect();
    poster.querySelectorAll(".qq-lamp").forEach(lamp => {
      const head = lamp.querySelector(".qq-lamp-head").getBoundingClientRect();
      const fromX = head.left + head.width / 2, fromY = head.top + head.height / 2;
      const toX = box.left + box.width / 2, toY = box.top + box.height * 0.45;
      lamp.style.setProperty("--qq-tilt", `${(Math.atan2(toX - fromX, fromY - toY) * 180 / Math.PI).toFixed(1)}deg`);
      lamp.style.setProperty("--qq-beam-len", `${Math.round(Math.hypot(toX - fromX, fromY - toY) + box.height * 0.5)}px`);
      lamp.style.setProperty("--qq-beam-w", `${Math.round(box.width * 1.05)}px`);
    });
    requestAnimationFrame(() => poster.classList.add("is-lit"));
  }

  function celebrate() {
    cancelConfetti();
    cancelConfetti = confettiBurst($p(".qq-fx"), panel);
  }

  /* ---- Vorschläge beim freien Raten -------------------------------------- */

  let hits = [], active = -1;
  function closeSuggest() { suggest.hidden = true; suggest.innerHTML = ""; hits = []; active = -1; input.setAttribute("aria-expanded", "false"); }
  function showSuggest() {
    hits = guessSuggestions(appState().movies || [], input.value);
    const tried = new Set((round?.misses || []).map(m => m.id));
    hits = hits.filter(m => !tried.has(m.id));
    active = hits.length ? 0 : -1;
    if (!hits.length) {
      suggest.innerHTML = input.value.trim().length >= 2 ? `<li class="cp-none">Kein Titel deiner Kinothek</li>` : "";
      suggest.hidden = !suggest.innerHTML;
      input.setAttribute("aria-expanded", String(!suggest.hidden));
      return;
    }
    suggest.innerHTML = hits.map((m, i) => `<li role="option" id="cp-opt-${i}" data-index="${i}" aria-selected="${i === active}">${label(m)}</li>`).join("");
    suggest.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }
  function moveActive(delta) {
    if (!hits.length) return;
    active = (active + delta + hits.length) % hits.length;
    suggest.querySelectorAll("[role=option]").forEach((li, i) => li.setAttribute("aria-selected", String(i === active)));
    input.setAttribute("aria-activedescendant", `cp-opt-${active}`);
  }
  input.addEventListener("input", showSuggest);
  input.addEventListener("keydown", event => {
    if (event.key === "ArrowDown") { event.preventDefault(); moveActive(1); }
    else if (event.key === "ArrowUp") { event.preventDefault(); moveActive(-1); }
    else if (event.key === "Escape") { if (!suggest.hidden) { event.preventDefault(); closeSuggest(); } }
  });
  $p(".cp-guess").addEventListener("submit", event => {
    event.preventDefault();
    if (active >= 0 && hits[active]) guess(hits[active]);
  });
  suggest.addEventListener("mousedown", event => {
    const li = event.target.closest("[role=option]");
    if (!li) return;
    event.preventDefault();
    guess(hits[li.dataset.index]);
  });

  /* ---- Statistik zurücksetzen (Rückfrage in der Leiste) ------------------- */

  function askReset(ask) {
    const box = $p(".qq-reset");
    box.innerHTML = ask
      ? `<span class="qq-reset-ask">Statistik wirklich löschen?</span><button class="qq-reset-yes" type="button">Ja, zurücksetzen</button><button class="qq-reset-no" type="button">Abbrechen</button>`
      : `<button class="qq-reset-start" type="button">Statistik zurücksetzen</button>`;
    box.querySelector(ask ? ".qq-reset-no" : ".qq-reset-start").focus({ preventScroll: true });
  }

  panel.addEventListener("click", event => {
    const choice = event.target.closest(".cp-choice");
    if (choice && round?.choices) return guess(round.choices[choice.dataset.index]);
    if (event.target.closest(".cp-more")) return uncover();
    if (event.target.closest(".cp-offer")) return offerChoices();
    if (event.target.closest(".qq-next")) return next();
    if (event.target.closest(".qq-reset-start")) return askReset(true);
    if (event.target.closest(".qq-reset-no")) return askReset(false);
    if (event.target.closest(".qq-reset-yes")) {
      const stats = emptyPuzzleStats();
      appState().puzzleStats = stats;
      saveDashboardData({ puzzleStats: stats }).catch(() => {});
      $p(".qq-stats").innerHTML = statsHtml(stats);
      askReset(false);
    }
  });

  // Tasten 1–4 bei der Auswahl (nicht beim Tippen)
  document.addEventListener("keydown", event => {
    if (panel.hidden || !round || round.done || !round.choices) return;
    if (event.target.closest?.("input, textarea, select, [contenteditable]") || event.ctrlKey || event.metaKey || event.altKey) return;
    if (/^[1-4]$/.test(event.key)) guess(round.choices[Number(event.key) - 1]);
  });

  // Höhe = sichtbarer Rest des Fensters (wie der Quizabend); Pixel bei neuer Größe neu zeichnen
  const fit = () => {
    if (panel.hidden) return;
    const top = panel.getBoundingClientRect().top + scrollY;
    const height = Math.max(520, Math.floor(innerHeight - top));
    panel.style.setProperty("--quiz-h", `${height}px`);
    const extra = document.documentElement.scrollHeight - innerHeight;
    if (extra > 0) panel.style.setProperty("--quiz-h", `${Math.max(520, height - extra)}px`);
    paint();
  };
  addEventListener("resize", fit);
  // Art des Aufdeckens in den Einstellungen geändert: sofort übernehmen
  addEventListener("dashboard:puzzle-reveal", () => paint());

  return {
    show() {
      requestAnimationFrame(fit);
      if (!started) { started = true; next(); }
    },
  };
}
