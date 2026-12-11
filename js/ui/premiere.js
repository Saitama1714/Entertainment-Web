import { escapeHtml, reducedMotion } from "../utils/dom.js";
import { genresOf } from "../logic/movies-logic.js";
import { runtimeOf, runtimeLabel, premiereTiming } from "../logic/tonight-logic.js";
import { confettiBurst } from "./confetti.js";

/*
 * Zufallsvorstellung (Ziel 10): Nach dem Cover-Roulette unter „Heute" wird
 * der gezogene Titel wie eine Premiere angekündigt. Ablauf (rund 7 s, mit
 * dem Roulette davor rund 10 s): Saal dimmt, Vorspann-Countdown 3 – 2 – 1,
 * Samtvorhang öffnet sich, der Titel zündet Buchstabe für Buchstabe als
 * Leuchtreklame, zwei Scheinwerfer schwenken auf das Plakat, Konfetti. Darunter
 * Jahr, Laufzeit, Genre und „Beginn jetzt · Ende gegen …", dann „Zur
 * Detailseite", „Nochmal ziehen" und die zwei Alternativen.
 * Klick oder Taste springt ans Ende; „Bewegung reduzieren": gleich die
 * Ankündigung. Esc oder × schließt, „Heute" zeigt den Vorschlag wie gewohnt.
 * Aussehen: css/premiere.css (immer dunkel).
 */

// Zeitplan in ms ab Start (data-phase am Wurzelelement, CSS macht den Rest)
const PHASES = [["dim", 0], ["count-3", 600], ["count-2", 1350], ["count-1", 2100], ["curtain", 2850], ["open", 3150], ["title", 3700], ["beams", 4900], ["ready", 5900]];
const LETTER_MS = 45;
const POSTER_COLORS = [["#7a2e24", "#3b1d1a"], ["#2f5464", "#16242e"], ["#4b6236", "#1f2a1c"], ["#5d3f73", "#2b1f33"], ["#7a5c1c", "#2e2412"], ["#9c0205", "#331414"]];
const hash = text => { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const href = movie => `movie.html?id=${encodeURIComponent(movie.id)}`;

let open = null; // laufende Vorstellung

function posterHtml(movie, small = false) {
  const cover = typeof movie.cover === "string" ? movie.cover.trim() : "";
  const [a, b] = POSTER_COLORS[hash(movie.title) % POSTER_COLORS.length];
  return `<span class="pm-plate${small ? " is-small" : ""}" style="--p1:${a};--p2:${b}"><b>${escapeHtml(movie.title || "")}</b>${cover ? `<img src="${escapeHtml(cover)}" alt="" decoding="async">` : ""}</span>`;
}

/* Titel als Leuchtreklame: jeder Buchstabe eine eigene Birne mit Verzögerung, Umbruch nur zwischen Wörtern */
function marqueeHtml(title) {
  let i = 0;
  return String(title || "").split(" ").map(word =>
    `<span class="pm-word">${[...word].map(ch => `<span class="pm-ch" style="--i:${i++}">${escapeHtml(ch)}</span>`).join("")}</span>`).join(" ");
}

function showHtml(pick, alts) {
  const facts = [pick.year, runtimeLabel(runtimeOf(pick)), genresOf(pick).slice(0, 3).join(", ")].filter(Boolean);
  return `
    <p class="pm-kicker">Heute Abend im Programm</p>
    <h2 class="pm-title" id="pm-title" aria-label="${escapeHtml(pick.title)}">${marqueeHtml(pick.title)}</h2>
    <div class="pm-poster">${posterHtml(pick)}</div>
    <p class="pm-facts">${facts.map(escapeHtml).join(" · ")}</p>
    <p class="pm-time">${escapeHtml(premiereTiming(pick))}</p>
    <div class="pm-actions">
      <a class="pm-button is-gold" href="${escapeHtml(href(pick))}">Zur Detailseite</a>
      <button class="pm-button" type="button" data-pm="again">Nochmal ziehen</button>
    </div>
    ${alts.length ? `<div class="pm-alts"><span class="pm-alts-label">Oder lieber</span>${alts.map((movie, k) => `
      <button type="button" class="pm-alt" data-pm-alt="${k}">${posterHtml(movie, true)}<span><b>${escapeHtml(movie.title)}</b><small>${escapeHtml([movie.year, runtimeLabel(runtimeOf(movie))].filter(Boolean).join(" · "))}</small></span></button>`).join("")}</div>` : ""}`;
}

/** Läuft gerade eine Vorstellung? */
export const isPremiereOpen = () => !!open;

/**
 * Startet die Vorstellung für `pick`.
 * @param {{ pick: object, alts: object[] }} current
 * @param {{ onAgain: () => void, onSwap: (index: number) => {pick: object, alts: object[]}, onClose?: () => void }} handlers
 */
export function playPremiere(current, { onAgain, onSwap, onClose = () => {} }) {
  closePremiere(true);
  const root = document.createElement("div");
  root.className = "premiere";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-labelledby", "pm-title");
  root.innerHTML = `
    <div class="pm-leader" aria-hidden="true"><span class="pm-ring"></span><span class="pm-sweep"></span><i class="pm-cross-h"></i><i class="pm-cross-v"></i><b class="pm-num"></b></div>
    <div class="pm-curtain pm-curtain-l" aria-hidden="true"></div><div class="pm-curtain pm-curtain-r" aria-hidden="true"></div>
    <span class="pm-beam pm-beam-l" aria-hidden="true"></span><span class="pm-beam pm-beam-r" aria-hidden="true"></span>
    <div class="pm-show">${showHtml(current.pick, current.alts)}</div>
    <button class="pm-close" type="button" aria-label="Vorstellung schließen">×</button>
    <div class="pm-fx" aria-hidden="true"></div>`;
  document.body.append(root);
  document.documentElement.classList.add("has-premiere");
  const timers = [];
  let stopConfetti = () => {};
  const lastFocus = document.activeElement;

  // Scheinwerfer aus den unteren Ecken genau auf das Plakat richten
  const aim = () => {
    const poster = root.querySelector(".pm-poster")?.getBoundingClientRect();
    if (!poster) return;
    const toX = poster.left + poster.width / 2, toY = poster.top + poster.height * 0.45;
    root.querySelectorAll(".pm-beam").forEach(beam => {
      const fromX = beam.classList.contains("pm-beam-l") ? 0 : innerWidth, fromY = innerHeight;
      beam.style.setProperty("--pm-tilt", `${(Math.atan2(toX - fromX, fromY - toY) * 180 / Math.PI).toFixed(1)}deg`);
      beam.style.setProperty("--pm-len", `${Math.round(Math.hypot(toX - fromX, fromY - toY) + poster.height * 0.45)}px`);
      beam.style.setProperty("--pm-w", `${Math.round(poster.width * 1.25)}px`);
    });
  };
  addEventListener("resize", aim);

  const setPhase = phase => {
    if (phase === "beams" || phase === "ready") aim();
    root.dataset.phase = phase;
    if (phase.startsWith("count-")) root.querySelector(".pm-num").textContent = phase.slice(6);
    if (phase === "ready") {
      root.classList.add("is-ready");
      stopConfetti = confettiBurst(root.querySelector(".pm-fx"), root);
      root.querySelector(".pm-actions a")?.focus({ preventScroll: true });
    }
  };
  const skip = () => {
    if (root.classList.contains("is-ready")) return;
    timers.forEach(clearTimeout);
    root.classList.add("is-skipped");
    setPhase("ready");
  };

  const instant = reducedMotion();
  root.style.setProperty("--letters", String([...String(current.pick.title || "")].length));
  if (instant) { root.classList.add("is-skipped"); setPhase("ready"); }
  else {
    requestAnimationFrame(() => setPhase("dim"));
    for (const [phase, at] of PHASES.slice(1)) timers.push(setTimeout(() => setPhase(phase), at));
  }

  const onKey = event => {
    if (event.key === "Escape") { event.preventDefault(); closePremiere(); return; }
    if (!root.classList.contains("is-ready")) { event.preventDefault(); skip(); }
  };
  document.addEventListener("keydown", onKey, true);

  root.addEventListener("click", event => {
    if (event.target.closest(".pm-close")) return closePremiere();
    if (!root.classList.contains("is-ready")) { event.preventDefault(); return skip(); }
    if (event.target.closest("[data-pm=again]")) { closePremiere(true); onAgain(); return; }
    const alt = event.target.closest("[data-pm-alt]");
    if (alt) {
      // Alternative nach vorn: neue Ankündigung ohne Countdown, nur der Titel zündet neu
      const next = onSwap(Number(alt.dataset.pmAlt));
      const show = root.querySelector(".pm-show");
      show.innerHTML = showHtml(next.pick, next.alts);
      root.style.setProperty("--letters", String([...String(next.pick.title || "")].length));
      root.classList.remove("is-skipped");
      root.dataset.phase = "swap";
      void show.offsetWidth;
      root.dataset.phase = "ready";
      show.querySelector(".pm-actions a")?.focus({ preventScroll: true });
    }
  });

  open = {
    close(silent) {
      timers.forEach(clearTimeout);
      stopConfetti();
      document.removeEventListener("keydown", onKey, true);
      removeEventListener("resize", aim);
      document.documentElement.classList.remove("has-premiere");
      open = null;
      if (silent || reducedMotion()) root.remove();
      else { root.classList.add("is-closing"); setTimeout(() => root.remove(), 380); }
      if (!silent) { onClose(); lastFocus?.focus?.({ preventScroll: true }); }
    },
  };
}

/** Schließt die Vorstellung (silent: ohne Ausblenden und ohne onClose, z. B. vor „Nochmal ziehen"). */
export function closePremiere(silent = false) {
  open?.close(silent);
}
