import { reducedMotion } from "../utils/dom.js";
import { streamersLayer } from "./occasion-art.js";

/*
 * Konfetti aus beiden unteren Ecken plus Luftschlangen von oben - wie beim
 * Quizabend (js/ui/quiz.js hat eine eigene Fassung). Genutzt vom Cover-Puzzle
 * und der Zufallsvorstellung. Bei „Bewegung reduzieren" nur die Luftschlangen.
 */
const COLORS = ["#e3c27a", "#fff1c4", "#c62a32", "#f2e6d0", "#d9a441", "#9c0205"];

/**
 * @param {HTMLElement} layer - leere, absolut über die Bühne gelegte Ebene.
 * @param {HTMLElement} [stage] - Fläche für die Maße (Standard: Elternelement).
 * @returns {() => void} hält die Animation an.
 */
export function confettiBurst(layer, stage = layer.parentElement, { count = 80, ms = 4000 } = {}) {
  const w = stage.clientWidth, h = stage.clientHeight;
  layer.innerHTML = `<canvas></canvas><div class="qq-streamers">${streamersLayer(Math.max(320, w), { motion: true })}</div>`;
  if (reducedMotion()) return () => {};
  const canvas = layer.querySelector("canvas"), ctx = canvas.getContext("2d"), dpr = devicePixelRatio || 1;
  canvas.width = w * dpr; canvas.height = h * dpr; ctx.scale(dpr, dpr);
  const parts = [];
  const add = (x, y, vx, vy) => parts.push({ x, y, vx, vy, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, s: 5 + Math.random() * 6, c: COLORS[Math.floor(Math.random() * COLORS.length)] });
  for (let i = 0; i < count; i++) add(0, h, 4 + Math.random() * 7, -(9 + Math.random() * 9));
  for (let i = 0; i < count; i++) add(w, h, -(4 + Math.random() * 7), -(9 + Math.random() * 9));
  let raf = 0;
  const start = performance.now();
  const step = now => {
    if (!canvas.isConnected) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.vy = Math.min(p.vy + 0.22, 4.2); p.vx *= 0.99; p.x += p.vx + Math.sin(p.a) * 0.6; p.y += p.vy; p.a += p.va;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
    }
    if (now - start < ms) raf = requestAnimationFrame(step); else ctx.clearRect(0, 0, w, h);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}
