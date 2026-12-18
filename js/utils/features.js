import { SITE } from "./host.js";

/*
 * Zentrale Modulliste (2.57, Nutzerwunsch 18.12.2026): ein Code für
 * Dashboard und Website - welche Module wo eingeschaltet sind, steht nur hier.
 *
 *   - Im JavaScript: `feature("quiz")` statt verstreuter `!SITE`-Abfragen.
 *   - In den Vorlagen views/*.html: `<!--modul:quiz-->…<!--/modul:quiz-->`.
 *     tools/build-site.mjs lässt solche Blöcke auf der Website weg, wenn das
 *     Modul dort aus ist (sonst bleibt der Inhalt ohne die Marker stehen).
 *
 * Die Grenze zur Website bleibt der Bauschritt: Private Daten (Lesezeichen,
 * Upgrade-Liste, Einstellungen) kommen nie in die sammlung.json, und was nur
 * Chrome kann, steht weiter in `<!--dashboard-->`-Blöcken.
 * Neues Modul: hier eintragen, `site` bewusst setzen, Marker/Abfragen nutzen.
 */
export const MODULES = {
  foyer:      { label: "Design „Foyer“ (Spule, Saalschilder, Ortsschild)", site: true },
  kinoNoir:   { label: "Design „Kino-Noir“ mit Hell/Dunkel-Auswahl",      site: false },
  bookmarks:  { label: "Lesezeichen und Favoriten",                       site: false },
  foyerHome:  { label: "Foyer-Übersicht (Programmtafel, Schaukästen)",    site: false },
  occasions:  { label: "Anlässe im Foyer",                                site: false },
  import:     { label: "IMDb-Import, Cover und Besetzung laden",          site: false },
  settings:   { label: "Einstellungen (Vorführraum)",                     site: false },
  siteView:   { label: "Dialog „Ansicht“ der Website",                    site: true, dashboard: false },
  savedFilters: { label: "Filter merken",                                 site: false },
  quiz:       { label: "Quizabend",                                       site: false },
  puzzle:     { label: "Cover-Puzzle",                                    site: false },
  album:      { label: "Kinokarten-Album",                                site: false },
  upgrade:    { label: "Upgrade – Das Kopierwerk (private Einkaufsliste)", site: false },
};

/** Ist das Modul hier eingeschaltet? (Dashboard: alles außer `dashboard: false`.) */
export function feature(name, site = SITE) {
  const module = MODULES[name];
  if (!module) throw new Error(`Unbekanntes Modul: ${name}`);
  return site ? module.site : module.dashboard !== false;
}
