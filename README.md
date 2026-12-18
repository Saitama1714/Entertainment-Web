# Meine Kinothek (Entertainment-Web)

Der Entertainment-Teil des Dashboards als eigenständige Website – zum
Anschauen, nicht zum Bearbeiten. Gepflegt wird die Kinothek weiter im
Dashboard; die Website zeigt einen Stand, den du ab und zu aktualisierst.

```
Dashboard  →  „Sicherung speichern"  →  werkzeug.html  →  data/sammlung.json  →  Website
```

Reine statische Seite (HTML, CSS, JavaScript-Module), kein Server, keine
Datenbank. Läuft bei jedem Anbieter für statische Seiten, z. B. GitHub Pages –
Anleitung in [docs/HOSTING.md](docs/HOSTING.md).

**Der Code kommt aus dem Dashboard:** Seiten, Skripte, Stile und Bilder baut
das Dashboard mit `npm run build:site` hierher – nur auf Anfrage, wenn die
Website mit dem Dashboard gleichziehen soll. Von Hand gepflegt werden hier nur
`data/`, `docs/`, diese README, das CHANGELOG, `robots.txt` und
`Sammlung-holen.bat`.

## Was die Website kann

- **Titel**: Raster mit Covern, Suche (Titel, Regie, Genre, Darsteller, Drehbuch), Filterleiste
  mit aufklappbaren Gruppen (Art, Genre, Medium, Status, Liste, Import, Bereiche) und Sortierung (Standard:
  IMDb-Bewertung). „Bereiche“ grenzt mit Reglern ein – Jahr, Bewertungen, Laufzeit, „Bewertet am“ von … bis. „Import" zeigt, was im Dashboard im dort eingestellten Zeitraum (Standard 4 Wochen)
  neu importiert oder durch den Import geändert wurde. Suche, Filter und Sortierung
  bleiben während des Besuchs erhalten, auch nach einer Detailseite.
  Beim Tippen erscheinen Vorschläge (Titel mit Cover, Personen, Genres). Im
  Raster wandern die Pfeiltasten durch die Cover, Enter öffnet, die Leertaste
  zeigt eine Schnellvorschau. Am Handy wechselt Wischen in Titel und Heute zum nächsten oder vorigen Reiter.
- **Zeitleiste**: Cover Flow (ein Titel groß in der Mitte, die Nachbarn
  schräg daneben), darunter eine Zeitleiste mit einem Strich je Titel –
  nach Erscheinen oder (wenn veröffentlicht) nach dem Tag meiner Bewertung;
  Klick aufs mittlere Cover zeigt den Abstand dazwischen. Suche und Filter
  wirken mit.
- **Filmuniversum**: die Kinothek als All – jedes Genre eine Galaxie, jeder
  Titel ein Stern, dazwischen die Menschen (Regie, Darsteller, Drehbuch).
  Stufenlos zoombar bis zu den Covern; Galaxien und Menschen öffnen ein
  Dossier, „Meine Stammbesetzung" als Rangliste, Titel führen zur
  Detailseite. Beim Öffnen der „Urknall" (höchstens einmal pro Stunde); am Handy hochkant.
- **Heute**: Gesamt/Gesehen/Offen und „Was schaue ich heute?" – eingrenzen
  (Laufzeit, Art, Medium, Genre), ziehen, Cover-Roulette.
- **Filmjahr**: „Mein Filmjahr" – Jahresrückblick in Karten zum
  Durchblättern (nach dem Tag meiner Bewertung, jedes Jahr wählbar):
  Zahlen, Kinotag, Monat, Abende am Stück, Top-Genre, Jahrzehnte,
  Weltreise, Stammbesetzung, Überraschung und Enttäuschung gegenüber IMDb,
  Geheimtipp, Regal, Höchstnote, Filmtyp, Abspann-Plakat. Nur, wenn meine
  Bewertungen veröffentlicht sind.
- **Ich gegen IMDb – „Das Duell"**: meine Note gegen die IMDb-Wertung als
  Showdown auf dunkler Bühne – ich in der goldenen Ecke, die Welt in der
  silbernen, Ring „einig mit der Welt" und Urteil-Stempel; Kampfwerte
  (Filme, Serien, Jahrzehnte, meine Zehner), das Feld (jeder Titel ein
  Punkt, waagerecht der Abstand, Zoom bis zu den Covern), „Zwölf Runden"
  (Genres, Klick setzt den Filter) und die Plädoyers „Meine Geheimtipps" /
  „Von mir unterschätzt". Die Schwelle kommt aus dem Dashboard; Knöpfe und
  Markierungen gelten nur für den Besuch. Beim Öffnen der Auftritt
  (höchstens einmal pro Stunde). Nur, wenn meine Bewertungen veröffentlicht
  sind.
- **Detailseite** je Titel als Bühne (das Cover groß und unscharf hinter dem Kopf): „Meine Bewertung" als Leuchtreklame, Knöpfe zu
  IMDb und WerStreamt.es (zeigt, wo der Titel im Stream läuft), die
  wichtigsten Angaben samt Besetzung, Wertungen, Freigabe, Land und Sprache;
  Genre-Schilder und Namen führen zu den passenden Titeln; Seltenes unter
  „Mehr Details"; „Ähnlich in der Kinothek"; Blättern per Knopf oder
  Pfeiltaste (in der Reihenfolge der Kinothek). Alte Links auf
  `titel.html?id=…` leiten weiter.
- **Passwort** (wahlweise, im Werkzeug): Besucher sehen die Kinothek erst
  nach Eingabe; ihr Browser merkt sich das. Nur ein Sichtschutz, siehe unten.
- **Filmzitat des Tages** über der Kinothek. Der Kinovorhang bleibt als
  schmaler Streifen am Rand stehen, die Kinothek nutzt die volle Breite.
- **Design „Foyer“** wie im Dashboard (seit 1.29.0, immer dunkel, auch am
  Handy): Ortsschild, Saalschild mit Eintrittskarte, Wegweiser-Spule oben
  rechts mit den Sälen.
- **Ansicht** (im Wegweiser): Kinovorhang („Lebendiger Stoff") bei jedem
  Besuch / einmal am Tag / nie, Vorschau, Kachel-Zoom beim Klick (an/aus,
  Tempo), Logo-Animation (wann, welche Bewegungen, Tempo), Lichtkegel,
  Tastenkürzel. Gilt nur im Browser des jeweiligen Besuchers.
- Fehlt eine wahlweise Angabe in der Datendatei (z. B. Gesehen-Status),
  verschwinden die passenden Filter, Sortierungen und Zahlen automatisch.

## Daten aktualisieren

**Mit der automatischen Sicherung (Standard):** Das Dashboard legt nach
jedem Import und jeder Änderung `sammlung.json` in den Download-Ordner
(Unterordner „Dashboard-Sicherungen“) – mit den Häkchen und dem Passwort aus
Einstellungen → Daten. Dann hier `Sammlung-holen.bat` doppelklicken, in
GitHub Desktop committen und **Push origin**.

**Von Hand über das Werkzeug:**

1. Im Dashboard: Einstellungen → Daten → **Sicherung speichern**.
2. Auf deiner Website `…/werkzeug.html` öffnen (die Seite ist nirgends
   verlinkt). Sicherung wählen, Häkchen setzen, **sammlung.json speichern**.
   Alles passiert nur in deinem Browser – die Sicherung wird nicht hochgeladen.
   Das Passwort (falls eingeschaltet) bleibt wie beim letzten Mal, solange
   du das Feld leer lässt.
3. Die neue Datei nach `data/sammlung.json` in diesen Ordner kopieren (alte
   ersetzen), in GitHub Desktop committen und **Push origin**. Nach ein, zwei
   Minuten zeigt die Website den neuen Stand.

Die Sicherung selbst gehört **nie** in diesen Ordner: Sie enthält deinen
OMDb-Schlüssel. `.gitignore` hält Dateien mit „sicherung" im Namen draußen.

## Was öffentlich ist

Die Website ist für jeden mit dem Link sichtbar, Suchmaschinen sind
ausgesperrt (`robots.txt`, `noindex`) – ein Geheimnis ist der Link trotzdem
nicht. Sichtbar ist genau das, was in `data/sammlung.json` steht:

| Immer | Wahlweise (Häkchen im Werkzeug) | Nie |
|---|---|---|
| Titel, Originaltitel, Jahr, Art, Genre, Regie, Laufzeit, Veröffentlichung, IMDb-Bewertung, -Stimmen, -Kennung und -Link, In IMDb aufgenommen/geändert, Position in der Liste, Beschreibung, Cover-Link, Zeitpunkt „vom Import angelegt/geändert" | Medium, Gesehen-Status und -Datum, eigene Bewertung, Namen der IMDb-Listen, Notizen (Standard: aus) | OMDb-Schlüssel, Favoriten, Einstellungen, interne Felder |

**Passwort:** Ist im Werkzeug eins gesetzt, liegt vor der Kinothek ein
Einlass. Das hält Neugierige ab, mehr nicht: Die Daten liegen weiterhin
offen in `data/sammlung.json`, und wer sich auskennt, ruft die Datei direkt
ab. In der Datei steht nur ein Prüfwert (SHA-256 mit Salz), nie das Passwort.

Hinweis: Alte Stände bleiben im Git-Verlauf abrufbar. Was einmal
veröffentlicht war, lässt sich durch eine neue Datei nicht ganz zurückholen.

Die Cover-Bilder werden direkt von IMDb/Amazon geladen (gespeichert ist nur
der Link).

## Aufbau

```
Gebaut aus dem Dashboard (npm run build:site):
  index.html             Kinothek (Titel, Zeitleiste, Filmuniversum, Heute, Filmjahr, Ich gegen IMDb), Kinovorhang
  movie.html             Detailseite eines Titels (?id=…)
  titel.html             Weiterleitung alter Links auf movie.html
  werkzeug.html          Daten vorbereiten: Sicherung → sammlung.json
  css/, assets/          Design, Logo, Schrift
  js/                    Bausteine des Dashboards; js/site/ nur für die Website

Gehört der Website:
  data/sammlung.json     Die veröffentlichten Daten (automatische Sicherung oder Werkzeug)
  docs/HOSTING.md        Veröffentlichen mit GitHub Pages
  Sammlung-holen.bat     Doppelklick: sammlung.json aus Downloads\Dashboard-Sicherungen nach data\
  robots.txt, .nojekyll  Suchmaschinen aussperren; GitHub Pages ohne Jekyll
```

Jede Seite nennt im Kopf (`<meta name="generator">`), aus welcher
Dashboard-Version sie gebaut ist.

## Verhältnis zum Dashboard

**Ein Code:** Die Website ist die Entertainment-Seite des Dashboards, nur
lesend. Derselbe Code erkennt an `<html data-site>`, dass er hier läuft:
Daten aus `data/sammlung.json` statt aus Chrome, kein Import, keine Abrufe,
kein Bearbeiten; „Meine Bewertung" statt „Deine Bewertung"; Angaben, die
nicht veröffentlicht sind, verschwinden samt Filtern und Ansichten. Dazu
kommen Einlass mit Passwort, Filmzitat, Stand und der Dialog „Ansicht".

**Gleichziehen nur auf Anfrage:** Neue Funktionen des Dashboards kommen erst
hierher, wenn im Dashboard `npm run build:site` läuft. Danach hier in GitHub
Desktop ansehen, committen, **Push origin**. Dateien, die der Bau nicht mehr
braucht, nennt er am Ende (löschen).

Die Datei `data/sammlung.json` ist der einzige Weg, auf dem Daten vom
Dashboard hierher kommen. Ihr Format wächst nur um neue Angaben (seit
Dashboard 2.33: die Besetzung); was schon drin war, bleibt gleich.

## Tests

Die Tests der Website laufen im Dashboard (`tests/site.test.mjs`,
`tests/browser/test_site.py`): Sie bauen die Website in einen temporären
Ordner und prüfen sie dort.

Lokal ansehen geht nur über einen kleinen Webserver (Browser laden
JavaScript-Module nicht von der Festplatte), z. B. `python -m http.server`
in diesem Ordner und dann http://localhost:8000.

Den Namen der Seite („Meine Kinothek") legt das Dashboard fest
(`js/site/site-constants.js` und die `<!--site …-->`-Teile der Vorlagen).
