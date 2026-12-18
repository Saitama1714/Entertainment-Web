# Änderungen

## 1.30.0 – Ohne Lichtkegel (Dashboard 2.58.0)
- Der Lichtkegel mit Staub im Saalschild ist entfernt, ebenso sein Schalter
  unter „Ansicht“.
- Wegweiser am Handy: die Karten „Kinothek“ und „Ansicht“ umbrechen nicht mehr.
- Nur im Dashboard: Kino-Noir und Hell/Dunkel entfernt, Foyer auch im
  schmalen Fenster, Design-Register für künftige Designs; der Code kommt über
  die gemeinsamen Dateien mit.

## 1.29.0 – Im Foyer-Stil (Dashboard 2.57.0)
- **Neues Aussehen:** Die Website trägt jetzt das Design „Foyer“ aus dem
  Dashboard statt Kino-Noir – Ortsschild oben („Saal 1 · Meine Kinothek“),
  Saalschild mit Glühbirnen und Eintrittskarte (Kinothek, Gesehen, Offen)
  samt „Stand: …“, große Suche mit Messing-Unterstrich, Filter als
  Ticket-Knöpfe, Detailseite als „Vorstellung“ mit Messingrahmen und
  Programmheft. Immer dunkel; die Auswahl Hell/Dunkel/System entfällt.
- **Wegweiser** statt Reiterleiste und Knöpfen: die Spule oben rechts öffnet
  innen „Kinothek“ und „Ansicht“ (Vorhang, Klick-Effekt, Logo, Lichtkegel),
  außen die Säle. Nachbarsäle auch direkt im Saalschild.
- **Am Handy** ebenfalls im Foyer: Kopfleiste in einer Zeile, kompaktes
  Saalschild, Wegweiser als Blatt mit Liste der Säle.
- Der Lichtkegel mit Staub liegt jetzt im Saalschild; die Werkzeug-Seite
  hat das Ortsschild „Vorführraum“.
- Funktionen unverändert. Nur im Dashboard bleiben: die zentrale Modulliste
  (`js/utils/features.js` kommt als Code mit) und Kino-Noir.

## 1.28.1 – Gleichstand mit Dashboard 2.56.0
- Gebaut aus Dashboard 2.56.0. Keine sichtbaren Änderungen: Der Adventskranz
  nur am Adventssonntag (sonst klein an der Girlande, Weihnachtsdeko bis
  Dreikönig), das Sortieren der Lesezeichen mit Bewegung und „Alles anzeigen“
  zum Reiter „Titel“ gibt es nur im Dashboard; ihr Code kommt über die
  gemeinsamen Dateien mit.

## 1.28.0 – Zufallsvorstellung (Dashboard 2.55.0)
- **Heute → Ziehen:** Nach dem Roulette startet eine kleine Vorstellung: Der
  Saal dimmt, Countdown 3 – 2 – 1, der Samtvorhang öffnet sich, der Titel
  zündet als Leuchtreklame, dazu Scheinwerfer und Konfetti. Darunter Jahr,
  Laufzeit, Genre und „Ende gegen …“, mit „Nochmal ziehen“ und zwei
  Alternativen. Klick oder Taste springt ans Ende, Esc schließt.
- Im Roulette sind alle Cover verschwommen, damit die Enthüllung eine
  Überraschung bleibt.
- Nur im Dashboard bleiben: das Cover-Puzzle, das Kinokarten-Album, der
  Kino-Jahrestag auf der Übersicht und „Neu stecken“ im Foyer; ihr Code kommt
  über die gemeinsamen Dateien mit, wird auf der Website aber nicht angezeigt.

## 1.27.0 – Laden ohne Springen (Dashboard 2.54.0)
- **Kinothek:** Die Seite erscheint in einem Zug, sobald sie fertig ist –
  kein kurz aufblitzender Reiter „Titel“ und kein nachrutschendes Gerüst mehr.
- **Klick auf ein Cover:** Während das Cover fliegt, wird die Seite dahinter
  schon zur Bühne der Titelseite (unscharfes Cover, Lichtschein, Titel); das
  Cover landet ohne leeren Rahmen.
- **Titelseite:** Titel, Angaben und „Ähnlich …“ erscheinen gemeinsam und
  leicht gestaffelt statt nacheinander aufzuploppen – auch direkt geöffnet.
- Nur im Dashboard bleiben: der nahtlose Seitenwechsel des Covers (Chromes
  Übergänge zwischen Seiten), weich einblendende Favicons, die ausgeteilten
  Cover im Quizabend und der Auftritt von Übersicht und Lesezeichen.

## 1.26.1 – Gleichstand mit Dashboard 2.53.0
- Gebaut aus Dashboard 2.53.0. Keine sichtbaren Änderungen: Der Bericht nach
  „Fehlende Cover laden“ und die Sprünge zum passenden Reiter nach
  Einstellungen gibt es nur im Dashboard.

## 1.26.0 – Mehr Filmzitate (Dashboard 2.52.0)
- **Filmzitat:** 387 statt 120 Zitate im Wechsel. Filme, deren Originaltitel
  weder deutsch noch englisch ist, stehen jetzt mit Originaltitel da (z. B.
  „Sen to Chihiro no kamikakushi“, „Il buono, il brutto, il cattivo“).
- Nur im Dashboard bleibt der neue Quizabend (Filmquiz mit Zitaten, Trivia
  und Fragen zur Kinothek); sein Code kommt über die gemeinsamen Dateien mit,
  wird auf der Website aber nicht angezeigt.

## 1.25.0 – Gleichstand mit Dashboard 2.51.0
- Gebaut aus Dashboard 2.51.0. Keine sichtbaren Änderungen: „In der Sammlung
  seit“, die Anlässe im Foyer und die größeren Schaukästen gibt es nur im
  Dashboard.

## 1.24.0 – Filter „Bereiche“ (Dashboard 2.49.1)
- **Filter „Bereiche“:** Neuer Knopf in der Filterleiste mit Reglern mit
  zwei Griffen für Jahr, IMDb-Bewertung, Laufzeit sowie – wenn
  veröffentlicht – meine Bewertung und „Bewertet am“. Zum Beispiel nur Filme
  von 1980 bis 1987. Balken zeigen, wie viele Titel wo liegen; genaue Werte
  lassen sich eintippen, dazu Schnellwahl (Jahrzehnte, „Ab 8“, „Bis 2 Std.“ …).
  Gesetzte Bereiche stehen als Pille mit × in der Leiste.
- Nur im Dashboard bleiben: Lesezeichen-Seite, Foyer mit „Kinothek“-Reihe,
  die neuen Einstellungen.

## 1.23.0 – Suchvorschläge, Tastatur, Cover-Stimmung (Dashboard 2.45.1)
- **Suchvorschläge:** Ab zwei Zeichen klappt unter der Suche eine Liste auf –
  Titel mit Cover, Personen und Genres, der Treffer hervorgehoben. Ein Titel
  öffnet die Detailseite, eine Person oder ein Genre wird zum Filter.
- **Tastatur im Cover-Raster:** Pfeiltasten wandern durch die Cover, Enter
  öffnet, die Leertaste zeigt eine Schnellvorschau.
- **Handy:** In Titel und Heute wechselt Wischen zum nächsten oder vorigen Reiter.
- **Kleine Bewegungen:** Cover neigen sich zur Maus mit Lichtreflex, die
  Reiter-Markierung gleitet, beim ersten Öffnen blenden die Cover versetzt ein
  und die Anzahl zählt hoch.
- **Detailseite als Bühne:** das Cover groß und unscharf hinter dem Kopf,
  Titel groß wie auf einem Plakat. Den farbigen Lichtschein gibt es nur, wenn
  die Cover-Seite es zulässt.
- Nur im Dashboard bleiben: Foyer, Aufbau der Übersicht, „Filter merken“,
  fließende Seitenwechsel und der Reiter „Upgrade“.

## 1.22.0 – Mehr Platz, keine Ecken-Deko (Dashboard 2.41.3)
- Der Kinovorhang ist im Ruhezustand 75 % schmaler; die Kinothek nutzt die
  gewonnene Breite (auf großen Bildschirmen deutlich mehr Cover je Reihe).
- Die Ecken-Deko unten links (Popcorn & Co.) ist entfernt.
- Mittlere Fensterbreiten (681–860 px): Die Reiter stehen in einer eigenen
  Zeile, nichts rutscht mehr aus dem Fenster.
- Das neue Design „Foyer" gibt es nur im Dashboard; die Website bleibt bei
  Kino-Noir.

## 1.21.1 – Gleichstand mit Dashboard 2.40.1
- Gebaut aus Dashboard 2.40.1. Keine sichtbaren Änderungen: Der neue Reiter
  „Upgrade“ (mit Merkliste und „Nicht upgraden“) bleibt bewusst nur im
  Dashboard; die Website enthält nur den gemeinsamen Code.

## 1.21.0 – Das Duell (Dashboard 2.39)
- „Ich gegen IMDb“ neu gestaltet: Plakat mit goldener und silberner Ecke,
  Ring „einig mit der Welt“ und Urteil-Stempel; Kampfwerte; das Feld statt
  des Schwarms (Abstand als Achse, Zoom bis zu den Covern, Schwelle auch
  an den Markierungen ziehbar); „Zwölf Runden“ nach Genre; Plädoyers mit den
  drei deutlichsten Titeln als Plakat.
- Auftritt beim Öffnen (Titel fliegen ins Feld, Stempel fällt); „Bewegung
  reduzieren“ lässt ihn weg.
- Urknall im Filmuniversum und der Auftritt spielen höchstens einmal pro
  Stunde.

## 1.20.0 – Filmuniversum (Dashboard 2.38)
- „Genres“ und „Besetzung“ sind jetzt eine Registerkarte: das
  „Filmuniversum“. Genres als Galaxien, Titel als Sterne, die Menschen
  dahinter dazwischen – stufenlos zoombar bis zu den Covern.
- Dossiers für Galaxien und Menschen (Titel kreisen um die Person,
  Weggefährten außen), „Meine Stammbesetzung“ als Rangliste im Dossier,
  Suche lässt passende Menschen pulsieren.
- „Urknall“ beim ersten Öffnen im Besuch; „Weniger Bewegung“ lässt ihn weg.
- Am Handy liegt das All hochkant. Schneller als vorher (Canvas).

## 1.19.0 – Ich gegen IMDb (Dashboard 2.37)
- Neue Registerkarte „Ich gegen IMDb“: meine Note gegen die IMDb-Wertung als
  Schwarm (umschaltbar auf Cover, zoombar), „Einig mit der Welt“, „Nach
  Genre“ und die Listen „Meine Geheimtipps“ / „Von mir unterschätzt“.
- Die Schwelle für die Listen kommt mit der `sammlung.json` aus dem Dashboard
  (`duelThreshold`, ältere Dateien: 1,5); Besucher können sie für ihren
  Besuch verschieben.

## 1.18.0 – Mein Filmjahr (Dashboard 2.36)
- Neue Registerkarte „Filmjahr“: „Mein Filmjahr“ als Jahresrückblick in bis
  zu 18 Karten (Zahlen, Gewohnheiten, Geschmack, Höhepunkte, Filmtyp,
  Abspann-Plakat) – jedes Jahr wählbar, zum Durchblättern per Pfeil, Taste,
  Wischen oder automatisch.
- Weltreise und Darsteller erscheinen, sobald die `sammlung.json` die
  Besetzung und OMDb-Angaben enthält.

## 1.17.0 – Meine Kinothek (Dashboard 2.35.2)
- Die Website heißt jetzt „Meine Kinothek“; „Sammlung“ wird überall zu
  „Kinothek“ („Ganze Kinothek“, „Zur Kinothek“ …).
- Neue Detailseite: „Meine Bewertung“ als Leuchtreklame, Knöpfe IMDb und
  WerStreamt.es mit dem Icon der Seite, aufgeräumte Angaben mit Besetzung,
  Rotten Tomatoes/Metascore, Staffeln, Freigabe, Land und Sprache;
  Genre-Schilder und Namen führen zu den passenden Titeln; „Mehr Details“
  eingeklappt.
- Kinoticket: Datum in dunkler Tinte, besser lesbar.
- Die neuen Angaben brauchen eine `sammlung.json` aus Dashboard 2.35.2, nachdem
  „Besetzung laden“ die Titel neu abgefragt hat.

## 1.16.1 – Lichtkegel aus dem Objektiv (Dashboard 2.34.1)
- Der Lichtkegel im Logo kommt jetzt genau aus dem Objektiv der Kamera.

## 1.16.0 – Das Logo bewegt sich (Dashboard 2.34)
- Das Medaillon oben links bewegt sich: Filmrollen samt Filmband und Kurbel,
  flackerndes Projektorlicht, Messing-Glanz. Standard: einmal beim Öffnen
  jeder Seite (nach dem Vorhang bzw. Einlass) und beim Darüberfahren.
- „Ansicht“ → Bewegung → Logo-Animation: Wann, welche Bewegungen, Tempo,
  Vorschau. Gilt nur im Browser des jeweiligen Besuchers.

## 1.15.0 – Gleichstand mit Dashboard 2.33
- Die Website wird jetzt aus dem Code des Dashboards gebaut
  (`npm run build:site` im Dashboard) – nur auf Anfrage. Alles hier außer
  `data/`, `docs/`, README, CHANGELOG, `robots.txt` und `Sammlung-holen.bat`
  kommt von dort.
- Neu wie im Dashboard: Registerkarten „Genres“ (vorher „Sternbild“, mit
  Legende), „Besetzung“ (Netz der Menschen, Rangliste, Personenkarten) und
  „Heute“ (Eingrenzen, Ziehen, Cover-Roulette) statt „Auf einen Blick“;
  Suche auch nach Darstellern und Drehbuch; „Ähnlich in der Sammlung“ auf der
  Detailseite.
- Detailseite heißt jetzt `movie.html`; alte Links auf `titel.html?id=…`
  leiten weiter.
- Die Tests der Website laufen jetzt im Dashboard; `tests/` hier entfällt.
- Besetzung braucht eine neue `sammlung.json` aus Dashboard 2.33 (nach der
  nächsten automatischen Sicherung `Sammlung-holen.bat`); bis dahin zeigt
  „Besetzung“ nur die Regie.

## 1.14.1 – Vom Dashboard entkoppelt
- Die Website übernimmt keinen Code mehr aus dem Dashboard und wird nur noch
  auf ausdrückliche Anweisung weiterentwickelt. Entfallen: `gemeinsam.txt`,
  `Gemeinsames-holen.bat` und der Abgleich-Test `tests/gemeinsam.test.mjs`.
- Die Daten kommen weiter wie bisher: `sammlung.json` aus der automatischen
  Sicherung des Dashboards, per `Sammlung-holen.bat` nach `data/`.

## 1.14.0 – Sternbild
- Neue Registerkarte „Sternbild“ wie im Dashboard 2.29: Genres als zoombare
  Karte mit Galaxien, Covern, Umrissen und Schnittmengen; Cover führen zur
  Detailseite. Umschalter „Bewertet / Ganze Sammlung“ nur, wenn die eigene
  Bewertung veröffentlicht ist. Ansicht bleibt für den Besuch gemerkt.

## 1.13.1 – Schlankere, schnellere Tests
- Logik-Tests der gemeinsamen Dateien laufen nur noch im Dashboard; hier
  bleiben Parität, Website-Logik und der Gleichstand-Test (der jetzt
  fehlschlägt, wenn der Dashboard-Ordner fehlt).
- Browser-Test wartet auf Zustände statt fester Pausen, ohne Doppelprüfungen
  (89 → 72 Prüfungen, etwa halbe Laufzeit).
- Sammlung und Detailseite setzen nach dem Start `<html data-ready>`.

## 1.13.0 – „Bewertet am“ statt „Gesehen am“
- „Gesehen am“ entfällt (war nur eine Kopie des IMDb-Bewertungsdatums). Das
  Kinoticket zeigt „Bewertet am“ mit dem Bewertungsdatum, sofern die eigene
  Bewertung veröffentlicht ist; sonst nur „Gesehen“.
- Sortierung „Bewertet am“ (nur wenn die Bewertung veröffentlicht ist).
- Werkzeug: Häkchen heißt „Gesehen-Status“.

## 1.12.3
- Detailseite: Titel erscheint (auch im Fenstertitel) erst nach dem Einlass;
  die Blättern-Leiste verschwindet, wenn es nichts zu blättern gibt.
- Aus der Durchsicht des Dashboards (gemeinsame Dateien): schnellerer
  Lade-Schimmer, Zeitleiste ohne Neuaufbau beim Überfahren, Ziehen endet sauber,
  Raster ohne Screenreader-Dauermeldungen, Fokus bleibt im Dialog.

## 1.12.2
- Kinoticket auf der Detailseite im neuen Design „Goldprägung, Chamois" (wie
  Dashboard 2.27.3), Schrift Cinzel liegt unter assets/fonts.

## 1.12.1
- Cover-Flug zuverlässig (wie Dashboard 2.27.1): Das Cover fliegt selbst an
  seinen Platz auf der Detailseite und steht dort beim ersten Zeichnen; folgt
  Ansicht → Bewegung (Tempo, „Aus"). Kein Rückflug mehr beim Zurückgehen.

## 1.12.0 – Motion-Design (wie im Dashboard 2.27)
- Klapptafel-Zahlen unter „Auf einen Blick".
- Umsortieren mit Gedächtnis: Cover gleiten bei Suche, Filter und Sortierung
  an ihren neuen Platz.
- Cover fliegt zur Detailseite (und, wenn der Browser die Sammlung im
  Zwischenspeicher hat, beim Zurückgehen wieder ins Raster).
- Eintrittskarte statt „Gesehen"-Plakette auf der Detailseite.
- Filmzitat als Leuchtreklame mit Lauflicht.
- Lichtkegel mit Staub im Kopf der Sammlung, abschaltbar unter Ansicht → Bewegung.
- Alles bleibt bei „Bewegung reduzieren" im System still.

## 1.11.1
- Einlass: Der geschlossen wartende Vorhang ist jetzt der hochwertige
  „Lebendige Stoff“ (WebGL) statt des einfachen Ersatzvorhangs.

## 1.11.0 – Einlass auf dem Vorhang
- Mit Passwort bleibt der Kinovorhang beim Laden geschlossen, die Eingabe
  liegt darauf. Erst nach dem richtigen Passwort öffnet er sich und gibt
  die Sammlung frei. Ohne Passwort (oder schon freigeschaltet) öffnet er
  sich wie bisher, sobald die Daten geladen sind. Spielt der Vorhang bei
  diesem Besuch nicht (Ansicht → „Nie“ o. Ä.), erscheint der Einlass wie
  bisher auf eigenem Hintergrund.

## 1.10.0 – Wie im Dashboard (Dashboard 2.26.0)
- Kachel-Zoom beim Klick auf Titel und Links, einstellbar unter „Ansicht“
  → Bewegung (Kachel-Zoom / Aus, Tempo) – gilt pro Browser.
- Filmzitat des Tages über der Sammlung.
- Die Ecken-Deko unten links ist die im Dashboard gewählte (`decor` in
  `sammlung.json`; ältere Dateien: Popcorn).
- `Sammlung-holen.bat`: holt die vom Dashboard automatisch gespeicherte
  `sammlung.json` aus dem Download-Ordner nach `data/`. Das Werkzeug bleibt
  für den Weg von Hand.
- `publish-logic.js` und `access-logic.js` liegen jetzt unter `js/logic/`
  und kommen aus dem Dashboard (`gemeinsam.txt`), dazu Kachel-Zoom und
  Filmzitat.

## 1.9.2 (Dashboard 2.25.2)
- Cover Flow: Spiegelungen bleiben beim Blättern sichtbar.

## 1.9.1 (Dashboard 2.25.1)
- Cover Flow der Zeitleiste zeigt so viele Cover, wie nebeneinander passen.

## 1.9.0 – Passwort und Streaming-Link (Dashboard 2.25.0)
- Wahlweise Passwort: Im Werkzeug „Passwortschutz einschalten" und ein
  Passwort eingeben. Besucher sehen dann zuerst einen Einlass mit Logo und
  Passwortfeld, erst danach die Sammlung (auch Detailseiten, die direkt
  aufgerufen werden). Der Browser merkt sich die Freischaltung; ein neues
  Passwort fragt wieder. Ein reiner Sichtschutz: In `sammlung.json` stehen
  nur Salz und Prüfwert (SHA-256), die Datei selbst bleibt abrufbar.
  Das Werkzeug merkt sich den Prüfwert, leeres Feld = Passwort behalten.
- Detailseite: „Streaming → Bei WerStreamt.es ansehen" (aus der
  IMDb-Kennung gebildet, kommt mit `movies-logic.js` aus dem Dashboard).
- Neu: `js/tools/access-logic.js`, `js/ui/site-gate.js`,
  `tests/access.test.mjs` (nur Website).

## 1.8.0 – Zeitleiste mit Cover Flow (Dashboard 2.24.1)
- Neue Registerkarte „Zeitleiste" wie im Dashboard: Cover Flow, darunter
  eine Zeitleiste mit einem Strich je Titel, Umschalter „Erschienen /
  Bewertet", Abstand zwischen Erscheinen und Bewertung per Klick aufs
  mittlere Cover oder Enter. Suche und Filter stehen dafür über den
  Registerkarten und gelten auch für die Zeitleiste.
- „Bewertet" und der Abstand erscheinen nur, wenn die eigene Bewertung
  veröffentlicht ist (Häkchen im Werkzeug); sonst nur „Erschienen".
- Registerkarte und Ansicht der Zeitleiste bleiben für den Besuch gemerkt.
- `js/ui/timeline.js`, `js/logic/timeline-logic.js` und
  `tests/timeline.test.mjs` sind neu in `gemeinsam.txt`. Keine neue
  Datendatei nötig.

## 1.7.0 – Sortierung mit Richtung (Dashboard 2.23.0)
- Sortierung als Auswahl plus Pfeil-Knopf (auf-/absteigend), neu auch nach
  Laufzeit und „Gesehen am" (nur wenn der Gesehen-Status veröffentlicht ist).
  Standard bleibt die IMDb-Bewertung. `js/ui/sort-control.js` ist neu in
  `gemeinsam.txt`.

## 1.6.0 – Zeitraum des Import-Filters (Dashboard 2.21.0)
- Das Werkzeug übernimmt den im Dashboard eingestellten Zeitraum des Filters
  „Import" in `sammlung.json` (`importWindowDays`, Standard 28 Tage); die
  Website filtert damit. Gemeinsame Dateien per `Gemeinsames-holen.bat`.

## 1.5.0 – Aufgeräumte Filterleiste (Dashboard 2.18.0)
- Filter als Zeile mit einem Knopf je Gruppe, Auswahl zum Aufklappen (auf
  dem Handy als Blatt von unten). Kommt über `Gemeinsames-holen.bat`;
  `js/pages/sammlung.js` ruft dafür `initFilterBar()` auf. Keine neue
  Datendatei nötig.

## 1.4.0 – Filter „Import" (Dashboard 2.17.0)
- Neue Filtergruppe „Import" (Neu/Geändert in den letzten 4 Wochen) wie im
  Dashboard. Das Werkzeug veröffentlicht dafür `importAddedAt` und
  `importChangedAt` immer mit (Grundangaben). Neue Datendatei nötig: im
  Dashboard „Sicherung speichern", dann im Werkzeug umwandeln.
- „Zuletzt hinzugekommen" entfällt; Standard-Sortierung ist die
  IMDb-Bewertung (auch für das Blättern auf der Detailseite). Ein gemerkter
  alter Zustand („recent") fällt automatisch darauf zurück.
- `tests/import-filter.test.mjs` ist neu in `gemeinsam.txt`.

## 1.3.0 – Gemeinsamer Code mit dem Dashboard
- Karten, Filter, Statistik, Vorhang, Medaillon, Design und Hilfsfunktionen
  sind jetzt dieselben Dateien wie im Dashboard (2.16.0). Liste in
  `gemeinsam.txt`; `Gemeinsames-holen.bat` holt sie per Doppelklick aus dem
  Dashboard-Ordner nebenan; `tests/gemeinsam.test.mjs` prüft, dass nichts
  auseinanderläuft.
- Kinovorhang wie im Dashboard nur noch „Lebendiger Stoff" (Auswahl
  „Vorhang-Animation" entfällt, „Vorschau abspielen" bleibt).

## 1.2.1
- Filtergruppe „Art" erkennt die deutschen IMDb-Bezeichnungen („Film",
  „Fernsehserie", „Miniserie" …) wie das Dashboard 2.14.1. Gilt sofort für
  die vorhandene Datendatei.

## 1.2.0 – Genre-Filter
- Neue Filtergruppe „Genre" wie im Dashboard 2.14.0 (alle Genres der
  Sammlung, alphabetisch; mehrere = ODER, mit anderen Gruppen = UND).
  Funktioniert mit der bestehenden Datendatei, kein neues Umwandeln nötig.

## 1.1.0 – 1:1 wie im Dashboard
- Das Werkzeug bereitet jeden Titel jetzt mit derselben Funktion auf wie das
  Dashboard (`newMovie()`) und veröffentlicht damit genau, was das Dashboard
  anzeigt - auch in Sonderfällen (fehlendes Medium, Gesehen als Text,
  Einträge ohne Titel, leere Listennamen).
- Einträge ohne Titel werden nicht mehr weggelassen (das Dashboard zeigt sie).
- Links (Cover, IMDb) werden Zeichen für Zeichen übernommen statt
  umformatiert; eingebettete Cover-Bilder (`data:image/…`) bleiben erhalten.
- Detailseite: zusätzlich IMDb-Kennung, „In IMDb aufgenommen/geändert" und
  „Position in der Liste"; alle Angaben in derselben Reihenfolge wie im
  Dashboard. Diese Felder erscheinen, sobald die Datendatei neu erzeugt wurde.
- Sortierung heißt „Meine Bewertung" (statt „Deine Bewertung").
- Neuer Abgleich-Test `tests/parity.test.mjs` (Dashboard ↔ Website).

## 1.0.1
- Fehler behoben: Titel ohne Medium erschienen auf der Website als „DVD".
  Das Werkzeug hatte leere Medien weggelassen, und die Website las ein
  fehlendes Medium (wie das Dashboard bei alten Daten) als DVD. Jetzt schreibt
  das Werkzeug das Medium immer aus, und die Website liest ein fehlendes Medium
  als „kein Medium" - auch bei bereits veröffentlichten Dateien.

## 1.0.0 – Erste Version
- Filmsammlung als Website, nur lesen: Raster mit Suche, Filter-Chips und
  Sortierung, Registerkarte „Auf einen Blick" mit Zahlen und Zufallspicker,
  Detailseite je Titel mit Blättern (Knöpfe und Pfeiltasten).
- Design wie im Dashboard (Kino-Noir, hell/dunkel), Logo-Medaillon,
  Kinovorhang beim Besuch; unter „Ansicht" einstellbar (bei jedem Besuch,
  einmal am Tag, nie) samt Vorhang-Animation.
- Werkzeug „Daten vorbereiten" (`werkzeug.html`): macht aus einer
  Dashboard-Sicherung die Datei `data/sammlung.json`. Positivliste der Felder,
  OMDb-Schlüssel und Einstellungen kommen nie mit; Medium, Gesehen-Status,
  eigene Bewertung, Listen und Notizen per Häkchen.
- Für Suchmaschinen gesperrt (`robots.txt`, `noindex`).
- Übernommen aus dem Dashboard 2.13.1.
