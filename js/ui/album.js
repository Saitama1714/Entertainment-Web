import { escapeHtml, reducedMotion } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { genresOf } from "../logic/movies-logic.js";
import { readCastData } from "../logic/cast-logic.js";
import { unpackPalette } from "../logic/ambient-logic.js";
import { coverAmbient } from "./ambient.js";
import {
  albumCards, filterCards, albumFilterOptions, albumPages, firstPageOfYear, albumSummary, emptyAlbumFilter, cardDate,
} from "../logic/album-logic.js";

/*
 * Kinokarten-Album (Ziel 11), eigener Saal unter Entertainment, nur Dashboard.
 * Jede Bewertung ist eine Eintrittskarte (js/logic/album-logic.js); das Album
 * zeigt Doppelseiten (am Handy eine Seite) mit je sechs eingeklebten Karten,
 * je Monat mindestens eine Seite. Umblättern mit 3D-Effekt (Pfeile, Tasten
 * ←/→, Wischen, Seitenecke), Sprungleiste mit Jahren, Suche und Filter.
 * Kartenarten nach Note: 10 Premium · 9 Farbkarte · 8 E-Ticket · ≤7 Thermo-Bon
 * (≤6 verblasst und zerknittert). Serien als „Dauerkarte". Klick → Detailseite.
 * Aussehen: css/album.css.
 */

const FLIP_MS = 850;
const narrow = () => matchMedia("(max-width: 760px)").matches;
const minutes = movie => Number(movie.runtimeMinutes) || 0;
const runtimeShort = m => (m ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} h` : "");
const hash = text => { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/* Cover-Farben für die Farbkarte: aus dem gemerkten Lichtschein (js/ui/ambient.js), sonst
   erst Farben aus dem Titel - die echten werden für sichtbare Karten nachgeholt (paintColors) */
const FALLBACK = [["#c8643c", "#1f4d6b"], ["#8a2f4b", "#2c3e70"], ["#3f7a5a", "#24304a"], ["#b07a2a", "#5a2430"], ["#5b4a9c", "#1f5d63"], ["#b2453a", "#3b2a54"]];
const rgb = c => `rgb(${c.r} ${c.g} ${c.b})`;
function coverColors(movie) {
  try {
    const palette = unpackPalette(JSON.parse(localStorage.getItem("dashboard:ambient") || "{}")[movie.cover]);
    if (palette) return { colors: [rgb(palette.primary), rgb(palette.secondary)], known: true };
  } catch { /* egal */ }
  return { colors: FALLBACK[hash(movie.title) % FALLBACK.length], known: false };
}
function paintColors(root) {
  root.querySelectorAll(".ak-farbe[data-cover]").forEach(card => {
    const url = card.dataset.cover;
    card.removeAttribute("data-cover");
    coverAmbient(url).then(palette => {
      if (!palette) return;
      card.style.setProperty("--c1", rgb(palette.primary));
      card.style.setProperty("--c2", rgb(palette.secondary));
    }).catch(() => {});
  });
}

const coverImg = (movie, cls = "") => {
  const src = typeof movie.cover === "string" ? movie.cover.trim() : "";
  return src
    ? `<img class="ak-cover ${cls}" src="${escapeHtml(src)}" alt="" decoding="async">`
    : `<span class="ak-cover ak-nocover ${cls}">${escapeHtml(movie.title || "")}</span>`;
};

/* ---- Die vier Kartenarten ---------------------------------------------------- */

function facts(card, cast) {
  const movie = card.movie;
  const genres = genresOf(movie).slice(0, 2).join(", ");
  const rated = cast?.r && !/^(N\/A|Not Rated|Unrated)$/i.test(cast.r) ? cast.r : "";
  return { genres, rated, year: movie.year || "", mins: minutes(movie), medium: movie.medium || "" };
}

function bon(card, f) {
  const m = card.movie;
  const lines = [["Datum", cardDate(card.day)], f.medium ? ["Saal", `Regal · ${f.medium}`] : null].filter(Boolean);
  // Knitterbild je Karte anders verschoben; ab Note 3 abwärts ein Eselsohr
  const seed = hash(`${m.id}k`);
  return `<div class="ak-card ak-bon${card.wear >= 4 ? " is-dogear" : ""}" style="--wear:${card.wear};--rot:${((hash(m.id) % 9) - 4) * 0.35 - card.wear * 0.5}deg;--kx:${-(seed % 150)}px;--ky:${-((seed >> 3) % 200)}px" data-w="270" data-h="370">${card.wear >= 4 ? `<span class="ak-dog" aria-hidden="true"></span>` : ""}
    <div class="ak-bon-brand">KINOTHEK</div><div class="ak-bon-sub">${card.series ? "Heimkino · Dauerkarte" : "Heimkino · Eintrittskarte"}</div>
    <div class="ak-rule"></div>
    <div class="ak-bon-head">${coverImg(m)}<div><div class="ak-bon-title">${escapeHtml(m.title)}</div><div>${escapeHtml(f.genres)}</div><div>${escapeHtml([f.year, f.mins ? `${f.mins} Min.` : "", f.rated].filter(Boolean).join(" · "))}</div></div></div>
    <div class="ak-rule"></div>
    <div class="ak-kv">${lines.map(([k, v]) => `<span>${k}</span><b>${escapeHtml(v)}</b>`).join("")}</div>
    <div class="ak-rule"></div>
    <div class="ak-bon-big"><span>${card.series ? "NOTE (SERIE)" : "DEINE NOTE"}</span><span>${card.rating} / 10</span></div>
    <div class="ak-code" aria-hidden="true"></div>
    <div class="ak-bon-nr">KARTE NR. ${String(card.number).padStart(4, "0")}</div>
  </div>`;
}

function eticket(card, f) {
  const m = card.movie;
  return `<div class="ak-card ak-eticket" data-w="280" data-h="372">
    <div class="ak-et-hero">${coverImg(m)}<h3>${escapeHtml(m.title)}<small>${escapeHtml([f.genres, f.rated].filter(Boolean).join(" · "))}</small></h3>${card.series ? `<span class="ak-season">Dauerkarte</span>` : ""}</div>
    <div class="ak-et-info">
      <div><span>Datum</span><b>${escapeHtml(cardDate(card.day).slice(0, 9))}</b></div><div><span>Jahr</span><b>${escapeHtml(f.year)}</b></div><div><span>${card.series ? "Folge" : "Dauer"}</span><b>${escapeHtml(runtimeShort(f.mins) || "–")}</b></div>
      <div><span>Saal</span><b>${f.medium ? "Regal" : "Heimkino"}</b></div><div><span>Medium</span><b>${escapeHtml(f.medium || "–")}</b></div><div><span>Karte</span><b>#${card.number}</b></div>
    </div>
    <div class="ak-et-cut" aria-hidden="true"></div>
    <div class="ak-et-bottom"><span class="ak-qr" aria-hidden="true" style="--seed:${hash(m.id) % 360}"></span><div><div class="ak-et-rating">${card.rating}<span>/10</span><small>Deine Note</small></div></div></div>
  </div>`;
}

function premium(card, f) {
  const m = card.movie;
  return `<div class="ak-card ak-premium" data-w="330" data-h="152"><div class="ak-pr-in">
    <div class="ak-pr-art">${coverImg(m)}</div>
    <div class="ak-pr-body"><span class="ak-pr-eyebrow">${card.series ? "KINOTHEK · DAUERKARTE" : "KINOTHEK · LOGE"}</span><h3 class="ak-foil">${escapeHtml(m.title)}</h3>
      <span class="ak-pr-meta">${escapeHtml([f.genres, f.year, f.mins ? `${f.mins} Min.` : "", f.rated].filter(Boolean).join(" · "))}</span>
      <span class="ak-pr-when">${escapeHtml(cardDate(card.day, true))}</span>${f.medium ? `<span class="ak-pr-meta">Im Regal · ${escapeHtml(f.medium)}</span>` : ""}</div>
    <div class="ak-pr-stub"><span>NOTE</span><b class="ak-foil">${card.rating}</b><span>VON 10</span><i>Nr. ${String(card.number).padStart(4, "0")}</i></div>
  </div><span class="ak-glare" aria-hidden="true"></span></div>`;
}

function farbe(card, f) {
  const m = card.movie;
  const { colors: [a, b], known } = coverColors(m);
  return `<div class="ak-card ak-farbe" style="--c1:${escapeHtml(a)};--c2:${escapeHtml(b)}"${!known && m.cover ? ` data-cover="${escapeHtml(m.cover)}"` : ""} data-w="320" data-h="176">
    <div class="ak-fa-main">
      <div class="ak-fa-top">${coverImg(m)}<div><h3>${escapeHtml(m.title)}</h3><div class="ak-fa-meta">${escapeHtml([f.genres, f.year].filter(Boolean).join(" · "))}</div>${f.rated ? `<div class="ak-fa-meta">${escapeHtml(f.rated)}</div>` : ""}${card.series ? `<div class="ak-fa-season">Dauerkarte</div>` : ""}</div></div>
      <div class="ak-fa-line"><span>Datum<b>${escapeHtml(cardDate(card.day))}</b></span><span>${card.series ? "Folge" : "Dauer"}<b>${f.mins ? `${f.mins} Min.` : "–"}</b></span>${f.medium ? `<span>Regal<b>${escapeHtml(f.medium)}</b></span>` : ""}</div>
    </div>
    <div class="ak-fa-stub"><div><span>Note</span><b>${card.rating}</b><span>Nr. ${card.number}</span></div></div>
  </div>`;
}

const RENDER = { bon, eticket, premium, farbe };

/* Jubiläum (Erste Karte, 100., 250. …): die Karte hängt gerahmt im Album – schwarzer Lackrahmen mit
   Goldfilet, dunkles Passepartout, darunter eine gravierte Messingplakette (Nutzerwahl 11.12.2026).
   Alles sitzt in .ak-fit und bewegt sich gemeinsam. */
const FRAME = { side: 30, top: 26, plaque: 66, bottom: 22 };
function plaqueHtml(card) {
  // Wichtigster Anlass oben, weitere Anlässe vor Titel und Datum („Erste 10 · Heat · Freitag, …")
  const [head, ...more] = card.honors?.length ? card.honors : ["Erste Karte"];
  const sub = [...more, card.movie.title, cardDate(card.day, true)].join(" · ");
  return `<span class="ak-plaque"><span class="ak-plaque-head">${escapeHtml(head)}</span><span class="ak-plaque-sub">${escapeHtml(sub)}</span></span>`;
}

function framed(card, cast) {
  const inner = RENDER[card.style](card, facts(card, cast));
  const [, w, h] = inner.match(/data-w="(\d+)" data-h="(\d+)"/) || [0, 300, 200];
  const W = Number(w) + 2 * FRAME.side, H = Number(h) + FRAME.top + FRAME.plaque + FRAME.bottom;
  return `<span class="ak-frame" data-w="${W}" data-h="${H}"><span class="ak-mat"><span class="ak-paper">${inner}</span>${plaqueHtml(card)}</span></span>`;
}

/** Eine eingeklebte Karte (auch für den Kino-Jahrestag, js/ui/anniversary.js). */
export function cardHtml(card, castData, href = `movie.html?id=${encodeURIComponent(card.movie.id)}`) {
  const cast = castData[String(card.movie.imdbId || "").trim()] || null;
  const tilt = ((hash(`${card.movie.id}t`) % 7) - 3) * 0.6;
  const label = `${card.movie.title}, bewertet am ${cardDate(card.day, true)} mit ${card.rating} von 10, Karte ${card.number}${card.series ? ", Dauerkarte" : ""}`;
  return `<a class="ak-cell${card.series ? " is-series" : ""}${card.jubilee ? " is-jubilee" : ""}" href="${escapeHtml(href)}" data-number="${card.number}" style="--tilt:${tilt}deg" aria-label="${escapeHtml(label)}">
    <span class="ak-fit">${card.jubilee ? framed(card, cast) : `<span class="ak-paper">${RENDER[card.style](card, facts(card, cast))}</span>`}</span>
  </a>`;
}

function pageHtml(page, index, total, castData) {
  if (!page) return `<div class="ak-page is-empty"><p class="ak-endnote">Ende des Albums</p></div>`;
  return `<div class="ak-page">
    <header class="ak-page-head"><span>${escapeHtml(page.label)}</span>${page.parts > 1 ? `<small>${page.part} / ${page.parts}</small>` : ""}</header>
    <div class="ak-grid" data-count="${page.cards.length}"${page.cards.length === 2 && page.cards.every(c => c.style === "bon" || c.style === "eticket") ? " data-tall" : ""}>${page.cards.map(card => cardHtml(card, castData)).join("")}</div>
    <footer class="ak-page-no">${index + 1}</footer>
  </div>`;
}

/**
 * Premium-Karte (Goldschnitt, Nutzerwahl 11.12.2026): Licht folgt der Maus über Goldkante
 * und Goldfolie (--lx/--ly 0…1). Nur bei Bewegung, sonst ruht die Karte - keine Daueranimation.
 */
export function premiumLight(root) {
  root.addEventListener("pointermove", event => {
    const card = event.target.closest?.(".ak-premium");
    if (!card || event.pointerType === "touch") return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--lx", Math.min(1, Math.max(0, (event.clientX - r.left) / r.width)).toFixed(3));
    card.style.setProperty("--ly", Math.min(1, Math.max(0, (event.clientY - r.top) / r.height)).toFixed(3));
  });
  root.addEventListener("pointerout", event => {
    const card = event.target.closest?.(".ak-premium");
    if (card && !card.contains(event.relatedTarget)) { card.style.removeProperty("--lx"); card.style.removeProperty("--ly"); }
  });
}

/* Karten passend in ihre Zelle skalieren (jede Kartenart hat ihre eigene Größe) */
export function fitCards(root) {
  // Größe sofort setzen, ohne Übergang - sonst „ploppen" die Karten nach dem Blättern auf
  root.classList.add("ak-nofx");
  root.querySelectorAll(".ak-cell").forEach(cell => {
    const card = cell.querySelector(".ak-frame") || cell.querySelector(".ak-card");
    if (!card) return;
    const w = Number(card.dataset.w), h = Number(card.dataset.h);
    if (!cell.clientWidth || !cell.clientHeight) return; // noch unsichtbar: später (ResizeObserver)
    const fit = Math.min(cell.clientWidth / w, cell.clientHeight / h) * 0.94;
    cell.style.setProperty("--fit", fit.toFixed(3));
    // Sichtbare Kartengröße: das Jubiläumsband sitzt an der Ecke der Karte, nicht der Zelle
    cell.style.setProperty("--vw", `${Math.round(w * fit)}px`);
    cell.style.setProperty("--vh", `${Math.round(h * fit)}px`);
  });
  void root.offsetWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("ak-nofx")));
}

/**
 * Album im Reiter (views/movies.html). Baut erst beim ersten Zeigen.
 * @param {HTMLElement} panel
 * @param {() => object} getState
 * @returns {{ show: () => void, refresh: () => void }}
 */
export function initAlbum(panel, getState) {
  let filter = emptyAlbumFilter();
  // ?karte=N (aus dem Kino-Jahrestag im Foyer): dort aufschlagen und die Karte zeigen
  let wanted = Number(new URLSearchParams(location.search).get("karte")) || null;
  let all = [], pages = [], spread = 0, turning = false, built = false;
  const per = () => (narrow() ? 1 : 2);

  panel.classList.add("album");
  panel.innerHTML = `
    <header class="ak-head"><div><p class="ak-eyebrow">Kinokarten</p><p class="ak-summary" aria-live="polite"></p></div>
      <form class="ak-tools" role="search" autocomplete="off">
        <label class="visually-hidden" for="ak-search">Im Album suchen</label><input id="ak-search" type="search" placeholder="Titel suchen …">
        <label class="visually-hidden" for="ak-year">Jahr</label><select id="ak-year"></select>
        <label class="visually-hidden" for="ak-min">Note</label><select id="ak-min"><option value="0">Alle Noten</option><option value="10">Nur 10er</option><option value="9">Ab 9</option><option value="8">Ab 8</option><option value="7">Ab 7</option></select>
        <label class="visually-hidden" for="ak-genre">Genre</label><select id="ak-genre"></select>
        <label class="visually-hidden" for="ak-kind">Art</label><select id="ak-kind"><option value="">Filme und Serien</option><option value="film">Nur Filme</option><option value="series">Nur Serien (Dauerkarten)</option></select>
        <button class="ak-reset" type="button" hidden>Zurücksetzen</button>
      </form></header>
    <nav class="ak-years" aria-label="Zu einem Jahr springen"></nav>
    <div class="ak-stage">
      <button class="ak-nav ak-prev" type="button" aria-label="Zurückblättern">${icon("arrow")}</button>
      <div class="ak-book" aria-live="polite"></div>
      <button class="ak-nav ak-next" type="button" aria-label="Weiterblättern">${icon("arrow")}</button>
    </div>
    <p class="ak-count"></p>`;
  const $a = selector => panel.querySelector(selector);
  const book = $a(".ak-book");
  premiumLight(book);

  function rebuild(keepNumber = null) {
    const state = getState();
    all = albumCards(state.movies || []);
    const shown = filterCards(all, filter);
    pages = albumPages(shown);
    const s = albumSummary(all);
    $a(".ak-summary").textContent = all.length
      ? `${s.total.toLocaleString("de-DE")} Karten gesammelt · ${s.top} Höchstnoten · ${s.series} Dauerkarten`
      : "Noch keine Karten – sie entstehen aus deinen Bewertungen beim IMDb-Import.";
    const opts = albumFilterOptions(all);
    $a("#ak-year").innerHTML = `<option value="">Alle Jahre</option>${opts.years.map(y => `<option${String(y) === String(filter.year) ? " selected" : ""}>${y}</option>`).join("")}`;
    $a("#ak-genre").innerHTML = `<option value="">Alle Genres</option>${opts.genres.map(g => `<option${g === filter.genre ? " selected" : ""}>${escapeHtml(g)}</option>`).join("")}`;
    $a(".ak-years").innerHTML = [...new Set(pages.map(p => p.y))].map(y => `<button type="button" data-year="${y}">${y}</button>`).join("");
    $a(".ak-reset").hidden = JSON.stringify(filter) === JSON.stringify(emptyAlbumFilter());
    // Ohne Vorgabe: die neuesten Seiten aufschlagen
    let target = pages.length - 1;
    if (keepNumber !== null) { const at = pages.findIndex(p => p.cards.some(c => c.number >= keepNumber)); if (at >= 0) target = at; }
    spread = Math.max(0, Math.floor(Math.max(0, target) / per()));
    render();
  }

  const pageAt = i => (i >= 0 && i < pages.length ? pages[i] : null);
  const castData = () => readCastData(getState().castData);

  function render() {
    const n = per(), first = spread * n, cd = castData();
    if (!pages.length) {
      book.innerHTML = `<div class="ak-page ak-empty"><p>${all.length ? "Keine Karte passt zu Suche und Filtern." : "Sobald du Titel auf IMDb bewertest und importierst, klebt hier jede Bewertung als Eintrittskarte."}</p></div>`;
    } else {
      book.innerHTML = n === 2
        ? `<div class="ak-side ak-left">${pageHtml(pageAt(first), first, pages.length, cd)}</div><div class="ak-side ak-right">${pageHtml(pageAt(first + 1), first + 1, pages.length, cd)}</div>`
        : `<div class="ak-side ak-single">${pageHtml(pageAt(first), first, pages.length, cd)}</div>`;
    }
    book.classList.toggle("is-single", n === 1);
    fitCards(book);
    paintColors(book);
    controls();
  }

  function controls() {
    const n = per(), first = spread * n;
    const last = Math.max(0, Math.ceil(pages.length / n) - 1);
    $a(".ak-prev").disabled = spread <= 0 || turning;
    $a(".ak-next").disabled = spread >= last || turning;
    const a = first + 1, b = Math.min(first + n, pages.length);
    $a(".ak-count").textContent = pages.length ? `${n === 2 && b > a ? `Seiten ${a}–${b}` : `Seite ${a}`} von ${pages.length}` : "";
    panel.querySelectorAll(".ak-years button").forEach(btn => btn.setAttribute("aria-current", String(Number(btn.dataset.year) === pageAt(first)?.y)));
  }

  /* Umblättern: ein Blatt dreht sich um seine Kante (vorwärts die rechte Seite nach links) */
  function turn(dir) {
    const n = per(), last = Math.max(0, Math.ceil(pages.length / n) - 1);
    const next = spread + dir;
    if (turning || next < 0 || next > last) return;
    if (reducedMotion()) { spread = next; render(); return; }
    turning = true;
    const cd = castData(), oldFirst = spread * n, newFirst = next * n;
    const leaf = document.createElement("div");
    leaf.className = `ak-leaf ${n === 1 ? "is-single" : dir > 0 ? "is-fwd" : "is-back"}`;
    let front, back;
    if (n === 1) { front = pageHtml(pageAt(oldFirst), oldFirst, pages.length, cd); back = ""; }
    else if (dir > 0) { front = pageHtml(pageAt(oldFirst + 1), oldFirst + 1, pages.length, cd); back = pageHtml(pageAt(newFirst), newFirst, pages.length, cd); }
    else { front = pageHtml(pageAt(oldFirst), oldFirst, pages.length, cd); back = pageHtml(pageAt(newFirst + 1), newFirst + 1, pages.length, cd); }
    leaf.innerHTML = `<div class="ak-face ak-front">${front}<span class="ak-shade"></span></div><div class="ak-face ak-back">${back}<span class="ak-shade"></span></div>`;
    // Darunter schon die neue Seite zeigen (die andere Hälfte bleibt bis zum Ende stehen)
    if (n === 1) book.querySelector(".ak-single").innerHTML = pageHtml(pageAt(newFirst), newFirst, pages.length, cd);
    else if (dir > 0) book.querySelector(".ak-right").innerHTML = pageHtml(pageAt(newFirst + 1), newFirst + 1, pages.length, cd);
    else book.querySelector(".ak-left").innerHTML = pageHtml(pageAt(newFirst), newFirst, pages.length, cd);
    book.append(leaf);
    fitCards(book);
    const angle = n === 1 ? -110 : dir > 0 ? -180 : 180;
    const anim = leaf.animate([{ transform: "rotateY(0deg)" }, { transform: `rotateY(${angle}deg)` }],
      { duration: n === 1 ? FLIP_MS * 0.75 : FLIP_MS, easing: "cubic-bezier(.45, .05, .25, 1)", fill: "forwards" });
    leaf.querySelectorAll(".ak-shade").forEach((shade, i) => shade.animate(
      i === 0 ? [{ opacity: 0 }, { opacity: 0.55 }] : [{ opacity: 0.55 }, { opacity: 0 }], { duration: FLIP_MS, easing: "ease-in-out", fill: "forwards" }));
    if (n === 1) leaf.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: FLIP_MS * 0.75, fill: "forwards" });
    $a(".ak-prev").disabled = $a(".ak-next").disabled = true;
    // Am Ende nichts neu aufbauen: die Rückseite des Blatts wird zur neuen Seite (kein Nachploppen)
    anim.onfinish = () => {
      if (n === 2) {
        const side = book.querySelector(dir > 0 ? ".ak-left" : ".ak-right");
        const page = leaf.querySelector(".ak-back .ak-page");
        if (side && page) side.replaceChildren(page);
      }
      leaf.remove();
      spread = next; turning = false;
      paintColors(book);
      controls();
    };
  }

  /* Gesuchte Karte kurz hervorheben (golden umrandet, hebt sich an) */
  function highlight(number) {
    requestAnimationFrame(() => {
      const cell = book.querySelector(`.ak-cell[data-number="${number}"]`);
      if (!cell) return;
      cell.classList.add("is-found");
      cell.addEventListener("animationend", () => cell.classList.remove("is-found"), { once: true });
    });
  }

  function jumpToPage(index) {
    const target = Math.floor(index / per());
    if (target === spread) return;
    if (Math.abs(target - spread) === 1) return turn(target - spread);
    spread = target;
    render();
    book.animate?.([{ opacity: 0.3, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease-out" });
  }

  // Bedienung
  panel.addEventListener("click", event => {
    if (event.target.closest(".ak-prev")) return turn(-1);
    if (event.target.closest(".ak-next")) return turn(1);
    const year = event.target.closest("[data-year]");
    if (year) return jumpToPage(firstPageOfYear(pages, year.dataset.year));
    if (event.target.closest(".ak-reset")) { filter = emptyAlbumFilter(); $a("#ak-search").value = ""; $a("#ak-min").value = "0"; $a("#ak-kind").value = ""; rebuild(); }
  });
  let typing;
  panel.addEventListener("input", event => {
    if (event.target.id !== "ak-search") return;
    clearTimeout(typing);
    typing = setTimeout(() => { filter = { ...filter, query: event.target.value }; rebuild(); }, 180);
  });
  panel.addEventListener("change", event => {
    const map = { "ak-year": "year", "ak-min": "min", "ak-genre": "genre", "ak-kind": "kind" };
    const key = map[event.target.id];
    if (!key) return;
    filter = { ...filter, [key]: key === "min" ? Number(event.target.value) : event.target.value };
    // Jahr gewählt: am Anfang des Jahres aufschlagen, sonst bei den neuesten Karten
    rebuild(key === "year" && filter.year ? 0 : null);
  });
  panel.querySelector(".ak-tools").addEventListener("submit", event => event.preventDefault());
  document.addEventListener("keydown", event => {
    if (panel.hidden || event.target.closest?.("input, textarea, select, [contenteditable]") || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "ArrowRight") { event.preventDefault(); turn(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); turn(-1); }
  });
  // Wischen
  let startX = null, swiped = false;
  book.addEventListener("pointerdown", event => { startX = event.clientX; swiped = false; });
  book.addEventListener("pointerup", event => {
    if (startX === null) return;
    const dx = event.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) { swiped = true; turn(dx < 0 ? 1 : -1); }
  });
  // Karten (Links, Bilder) nicht ziehen lassen, sonst bricht das Wischen mit der Maus ab
  book.addEventListener("dragstart", event => event.preventDefault());
  // Nach dem Wischen oder während des Umblätterns keine Karte öffnen
  book.addEventListener("click", event => { if (turning || swiped) { event.preventDefault(); swiped = false; } });
  let lastPer = per();
  new ResizeObserver(() => {
    if (panel.hidden) return;
    if (per() !== lastPer) { const first = spread * lastPer; lastPer = per(); spread = Math.floor(first / lastPer); render(); }
    else fitCards(book);
  }).observe(book);

  return {
    show() {
      if (!built) { built = true; rebuild(wanted); } else render();
      if (wanted) { const number = wanted; wanted = null; highlight(number); }
    },
    refresh() { if (built) rebuild(); },
  };
}
