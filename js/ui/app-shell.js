import { $ } from "../utils/dom.js";
import { saveDashboardData, syncBootMirror } from "../storage.js";
import { openSettingsModal } from "./settings-modal.js";
import { initLinkTransitions } from "./link-transition.js";
import { initBrandMedallion } from "./brand-medallion.js";
import { initAutoBackup } from "./auto-backup.js";
import { normalizeMovies } from "../collection.js";
import { initFoyer } from "./foyer.js";
import { initImageFade } from "./image-fade.js";
import { designSkin } from "../logic/foyer-logic.js";

/*
 * Gemeinsame Kopfleiste aller Seiten: Logo-Medaillon, Einstellungen-Knopf
 * und Zurück-Knopf (im Foyer über den Wegweiser). Schaltet außerdem die
 * Klick-Animationen für Links ein (js/ui/link-transition.js) - so hat jede
 * Seite sie, ohne sie einzeln einzubinden.
 */

/**
 * Design aus dem Register (js/logic/foyer-logic.js, DESIGNS): setzt
 * <html data-skin> und meldet einen Wechsel (Ereignis „dashboard:skin",
 * js/ui/foyer.js baut auf bzw. ab). Seit 2.58 gibt es nur das Foyer - immer
 * dunkel, in jeder Fensterbreite; Kino-Noir und Hell/Dunkel sind entfernt.
 */
export function applyDesign(state) {
  const root = document.documentElement;
  const skin = designSkin(state.design);
  const before = root.dataset.skin;
  root.dataset.skin = skin;
  root.dataset.theme = "dark";
  if (skin !== before) window.dispatchEvent(new CustomEvent("dashboard:skin", { detail: { foyer: skin === "foyer", skin } }));
  return skin === "foyer";
}

/** Design anwenden und den Spiegel für den nächsten Seitenstart (js/boot.js) aktuell halten. */
export function applyTheme(state) {
  applyDesign(state);
  syncBootMirror(state);
}

/**
 * Verdrahtet die Kopfleiste, die auf allen Seiten identisch ist:
 * Design-Auswahl und Einstellungen-Dialog (inkl. Export/Import).
 * @param {object} state - Aktueller Dashboard-Zustand.
 * @param {{onImported?: Function, tools?: Record<string, Function>}} [hooks] - onImported
 *   wird nach einem erfolgreichen Datei-Import aufgerufen, damit die Seite neu
 *   rendern kann; tools sind die Werkzeuge der Kinothek (nur Entertainment).
 */
export function initAppShell(state, hooks = {}) {
  initImageFade(); // Favicons weich statt hart (2.54)
  initFoyer(state, { onSettings: () => openSettingsModal(state, hooks.onImported, hooks.tools) });
  applyTheme(state);
  followOtherTabs(state, hooks);
  initBrandMedallion({ motion: state.logoMotion }); // Logo-Animation nach den Einstellungen
  initLinkTransitions(state);
  initAutoBackup(state); // Sicherung nach Import/Änderungen (Einstellungen → Daten)

  const settingsButton = $("#settings-button");
  if (settingsButton) {
    settingsButton.addEventListener("click", () => openSettingsModal(state, hooks.onImported, hooks.tools));
  }

  const backButton = $("#back-button");
  if (backButton) {
    backButton.addEventListener("click", () => {
      // Wurde die Seite direkt geöffnet, gibt es keinen Verlauf zum Zurückgehen.
      if (window.history.length > 1) window.history.back();
      else window.location.href = location.pathname.includes("/views/") ? "../index.html" : "index.html";
    });
  }
}

/*
 * Mehrere Dashboard-Tabs: Jede Seite lädt ihre Daten einmal und speichert
 * später die ganze Liste zurück. Ändert ein anderer Tab Titel oder Favoriten
 * (Import, Löschen, Sortieren …), übernimmt diese Seite den neuen Stand sofort
 * und zeichnet neu - sonst würde ihr nächstes Speichern die Änderung des
 * anderen Tabs überschreiben. Eigene Speichervorgänge kommen hier ebenfalls
 * an, ändern aber nichts (gleicher Stand) und lösen kein Neuzeichnen aus.
 */
const SHARED_KEYS = ["movies", "pinnedBookmarkIds"];

function followOtherTabs(state, hooks) {
  globalThis.chrome?.storage?.onChanged?.addListener((changes, area) => {
    if (area !== "local") return;
    let changed = false;
    for (const key of SHARED_KEYS) {
      const next = changes[key]?.newValue;
      if (!Array.isArray(next) || JSON.stringify(next) === JSON.stringify(state[key])) continue;
      state[key] = key === "movies" ? normalizeMovies(next) : next;
      changed = true;
    }
    if (changed) hooks.onImported?.();
  });
}
