# Entwicklungsregeln

Diese Datei enthält nur Arbeitsregeln, die für jede Änderung gelten. Sie wird nur angepasst, wenn sich die Arbeitsweise ändert, nicht bei neuen Features. Fachliche Details für Entwickler stehen in `docs/`:

- `docs/GAME_CONCEPT.md`: Spielidee und verbindliche Grundsätze für Stationslevel. Vor Arbeiten an einer Karte lesen.
- `docs/ARCHITECTURE.md`: Aufbau, Datenfluss und **Fachliche Leitplanken** (Reservierungen, Fahraufträge, Betriebsarten, Stellwerk, Signale, Blöcke, Flankenschutz, Dienste, Ladung). Vor Änderungen an `src/simulation` lesen.
- `docs/adr/`: Begründungen getroffener Designentscheidungen.
- `docs/HISTORICAL_REFERENCE.md`: Quellen und bewusste Vereinfachungen (Preußen um 1920).

## Spielerdokumentation

- Alles, was Spielern etwas erklärt, steht ausschließlich im Handbuch im Spiel (`src/ui/handbook`), als React-Abschnitte in den Kapiteln Erste Schritte, Betrieb, Fahrzeuge und Stellwerk. Keine Spieleranleitungen unter `docs/` oder als Markdown; `docs/` bleibt Entwicklerdokumentation.
- Das Handbuch erklärt ausschließlich Bedienung und Informationen für Spielentscheidungen. Keine Assetbeschreibungen, Implementierungsdetails, Featureübersichten oder allgemeinen Entwicklungsstände übernehmen.
- Abbildungen im Handbuch zeichnen mit demselben Code wie Karte und Stellwerk (Hebel, Signale, Tafeln, Fahrzeugportraits); keine Bildschirmfotos.
- Neue oder geänderte Funktionen ergänzen den passenden Handbuchabschnitt im selben Commit. Texte knapp halten und die bestehende Stelle überarbeiten, statt Absätze anzuhängen.
- Keine separate Statusübersicht oder Featureliste pflegen. Das Spiel zeigt die vorhandenen Funktionen; offene und erledigte Arbeit sowie der Verlauf stehen in GitHub-Issues und Commits.

## Architektur

- Jede spielbare Station ist ein eigenes Level mit eigenen Daten; gemeinsame Simulation, Bedienung und Bauteile wiederverwenden. Bei Änderungen am Einstieg zwei Stationslevel prüfen: Das neue erbt keine Falkenried-Daten, das bestehende spielt unverändert.
- TypeScript Strict Mode. `src/simulation` importiert weder React, PixiJS noch DOM.
- Spielzustand ändert sich nur über typisierte Commands im Worker; die Darstellung liest Snapshots.
- Feste 50-ms-Schritte, keine Abhängigkeit von Framerate oder unkontrolliertem Zufall.
- Metrische Einheiten (m, s, kg; Fahrzeugdaten ausdrücklich in t, kW, kN, km/h). Bewegung ausschließlich in m/s.
- Automatische Dienste (G8.1, T11) benutzen dieselben Commands und Sperrprüfungen wie der Spieler.
- Sicherheit: Reservierungen atomar erwerben, erst nach der letzten Fahrzeugkante freigeben. Normales Anhalten mit Betriebsbremsung; Soforthalte nur als Fehler-Sicherung.
- Bildassets liegen unter `src/rendering/assets` und werden nur als WebP eingebunden (verlustbehaftet, Alpha erhalten, z. B. `cwebp -q 86 -alpha_q 100 -m 6 -sharp_yuv`). Kartenbilder werden auf höchstens 64 px je Meter verkleinert (Zoom 32 × Pixeldichte 2, plus 10 % Reserve; beim stärksten Zoom 48 werden sie leicht vergrößert, das ist gewollt, um Speicher zu sparen); der Faktor steht im Dateinamen (`name@0.4x.webp`), Pixi liest ihn als `resolution`, sodass Bildausschnitte und Messpunkte in Originalpixeln gültig bleiben. Den Zoom dafür nicht begrenzen. Kein PNG/JPEG in `src/`; `pnpm lint` prüft das. Was ohne Bild darstellbar ist, wird prozedural gezeichnet; fehlende Bilder fallen auf die prozedurale Darstellung zurück. Keine Webfonts.
- Boden- und Gleistexturen sind nahtlos kachelbare WebP-Kacheln mit Zweierpotenz-Seitenlänge, bei 64 px je Meter, mit Wiederholmodus und Mipmaps. Flächen bleiben Polygone mit Texturfüllung. Auf der Karte ist das Gleis ein 3D-Modell: Schienenoberkante auf `RAIL_LEVEL` über Gelände, Damm mit Krone und Böschung, Bahnhof als gefülltes Sandplanum, Schwellen als Körper; Schienenprofil, Weichenzungen und Herzstücke bleiben prozedural. Alles, was an der Schiene hängt (Fahrzeuge, Zugschluss, Prellböcke, Bahnsteige), wird über den gemeinsamen GPU-Hub auf Schienenhöhe gesetzt; Ausrüstung neben dem Gleis (Signale, Antriebe, Laternen, Drahtzug) folgt der Dammoberfläche. Jede Textur hat einen prozeduralen Ersatz in Flächenfarbe, der auch in der Übersicht genügen darf.

## Spielstand

- Geladen wird nur die aktuelle Version (`SAVE_VERSION` in `src/persistence/save.ts`); ältere Stände werden mit klarer Meldung abgewiesen, keine Migration. Formatänderungen erhöhen die Version. Unbekannte Netze werden abgewiesen.
- Fixtures unter `src/persistence/fixtures` nicht verändern.

## Kartenbedienung

- Alle klickbaren Kartenobjekte und gültigen Zielpunkte zeigen beim Überfahren den Zeiger-Cursor. Cursor und Klick verwenden dieselben Trefferprüfungen und Prioritäten; neue Interaktionen werden immer in beide eingebunden. Leere Kartenfläche bleibt zum Verschieben greifbar.
- Auswahlrahmen und Klickbereiche orientieren sich an den tatsächlich dargestellten Assetmaßen. Hilfsmarkierungen bleiben beim Zoomen kompakt; feste Mindestgrößen in Metern dürfen keine übergroßen Bildschirmmarkierungen erzeugen.

## Code

- Keine Kommentare in Code, Tests und CSS. Ausnahme: Werkzeug-Direktiven (`eslint-…`, `@ts-…`, `prettier-ignore`). Erklärungen gehören in Commit-Nachrichten und `docs/`.
- Produktivcode (`src/`): Funktionen höchstens 30 Zeilen, Dateien höchstens 400 Zeilen. Große Module thematisch aufteilen; der ursprüngliche Modulpfad exportiert weiter dieselben Namen. `pnpm lint` prüft das.

## Commits und Releases

- Commit-Titel folgen Conventional Commits, englisch: `feat:` für neue Spielfunktionen und sichtbare Neuerungen, `fix:` für Fehlerbehebungen, `perf:` für Leistung, außerdem `refactor:`, `docs:`, `test:`, `ci:`, `build:`, `chore:`. Optional mit Bereich (`feat(steam): …`). Brechende Änderungen, etwa ein neues Spielstandformat, das alte Stände abweist, mit `!` (`feat!: …`) oder `BREAKING CHANGE:` im Text.
- Veröffentlicht wird nur über den manuellen Workflow „Release“; er leitet die Version und die Release-Notizen aus diesen Präfixen ab (`scripts/release-version.mjs`). `test:`, `ci:`, `build:`, `chore:` und `style:` erscheinen nicht in den Notizen.

## Tests

- Simulationslogik und Invarianten (keine Überlappungen, keine Positionssprünge, gültige Übergänge, vollständiger Fahrzeugbestand) in Vitest prüfen (`tests/unit`, `tests/integration`).
- Oberflächen (Panels, Dialoge, Inspektor, Stellwerksleiste, Handbuch, Editor) mit Vitest und React Testing Library in `tests/ui` prüfen. `tests/ui/harness.tsx` rendert Kopfzeile, Inspektor und Dialoge ohne Karte und wendet Commands synchron mit der echten Simulation an; Zustände aus `tests/helpers/scenarios.ts`, Zeit über `run`.
- Playwright (`tests/e2e`) nur für das, was einen echten Browser braucht: Karte und Kamera, Klicks in die Karte, Layout und Größen, Grafik im Asset-Lab, Speichern im Browser und ein Smoke-Test. Keine Panel-Logik im Browser testen, keine Bildschirmfotos ohne Prüfung, keine langen Fahrten abwarten: Ausgangszustände als kleine Testebene (`src/test-levels`, `openTestLevel`) herstellen; echtes Speichern und Laden bleibt ein eigener Integrationsfall. Browsertests öffnen das Spiel mit `?kulisse=aus`; nur Tests, die Kulisse prüfen, laden die volle Szene. Schatten sind in Browsertests ausgeschaltet (`ironjunction.shadows` in `playwright.config.ts`); nur Tests, die Schatten oder die Three.js-Kopplung prüfen, schalten sie mit `?schatten=an` ein. Reine Kulisse ohne Betriebs- oder Bedienfunktion (Wald, Vegetation, künftig Ortsbebauung, Straßen- und Gartendekor) hängt immer an `sceneryEnabled()`; Gebäude und Anlagen mit Spielfunktion (Stellwerke, Bahnhof, Bw, Betriebe) bleiben sichtbar.
- Automatisierte Tests erst nach ausdrücklicher Abnahme des aktuellen Stands durch den Nutzer und vor dem Pushen ausführen, außer der Nutzer fordert einen Testlauf ausdrücklich an. Zwischenstände lokal im Browser zur Sichtprüfung bereitstellen; nicht bei jeder Anpassung Tests starten.
- Nach Abnahme und vor dem Pushen: `pnpm format`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, bei Änderungen am Mehrspieler auch `composer --working-dir=server test`. Betroffene Dokumentation und Handbuchabschnitte aktuell halten.
- Der Betriebstag (`tests/operating-day`, `pnpm test:day`) spielt Stationen von 8 bis 21 Uhr mit einem festen Testspieler durch und dauert mehrere Minuten je Station. Nur auf ausdrückliche Anforderung des Nutzers starten; er gehört weder zu `pnpm test` noch in die Actions.

## Wagentiefe

- Wagen werden in voller, maßhaltiger Breite gezeichnet (`WAGON_ART_DEPTH = 1`). Die frühere schmalere Aufbautiefe 0,85 ist nur noch als Vergleichsfassung im Testgleis (`setup=wagen-tiefe`) erhalten (`LEGACY_SLIM_DEPTH`). Länge, Höhe, Radaufstand und Puffermitten bleiben maßhaltig; keine pauschale Skalierung des Fahrzeugs und keine Änderung der Simulationsmaße.

## 3D-Modelle und drehbare Kamera

- Die Karte hat eine drehbare und neigbare Kamera. Objekte mit Höhe werden als metrische 3D-Bauteilmodelle gebaut und über den GPU-Pfad gezeichnet, nicht als Rasterbild oder als 2D-Zeichnung mit fest eingebackener Schrägsicht. Details siehe `docs/MODULAR_GRAPHICS.md` (Abschnitt „Drehbare Kamera und GPU-Darstellung“).
- Modelle sind unabhängig von der Blickrichtung: keine Auswahl oder Reihenfolge nach Kamerawinkel, kein Verwerfen von Rückflächen, keine Spiegelung per `scale.x = -1`, kein Zwischenspeichern als Textur. Verdeckung regelt der Tiefenpuffer. Einzige Ausnahme sind Vegetationskarten, die je Kameraneigung gebacken und ausgewählt werden (ADR 0022).
- Schrift, Symbole und Kleinteile gehören als Flächen ins Modell oder als mitgeführte Anschrift auf alle betroffenen Wände; Signale und Tafeln stehen in echter Ausrichtung zur Fahrtrichtung.
- Bildschirm- und Weltkoordinaten nur über die gemeinsamen Kamerafunktionen umrechnen, nie über `tx + x * scale`; das gilt auch für Browsertests.
- Neue oder geänderte Modelle im Testgleis und auf der Karte aus mehreren Kamerawinkeln prüfen, mindestens Startansicht und Gegenseite.
- Geometrie sparsam bauen: Wände als wenige Körper mit Materialtextur, Fenster, Türen und Erker als angesetzte Bauteile, Kleinteile unter etwa 3 cm als Textur oder Detailfläche, nichts Verdecktes. Regeln und Richtwerte in `docs/art/STYLE_GUIDE.md` („Geometrie sparsam bauen“); `tests/unit/render-budget.test.ts` wacht darüber.

## Grafikprüfung im Testgleis

- Verbindliche Stilreferenz für neue und überarbeitete Gebäude, Infrastruktur und Ausstattung ist das vorhandene Stellwerk. `docs/art/STYLE_GUIDE.md` vor Grafikänderungen lesen. Modularität bleibt erhalten; reine Farbflächen oder nachträglich aufgestreute Punkte ersetzen keine passende Materialtiefe. Vor Abschluss direkt neben der Referenz bei gleichem metrischem Maßstab und Zoom vergleichen; Perspektive, Licht, Dachdeckung, Stein, Holz und Metall gemeinsam prüfen.
- Neue und geänderte Grafikobjekte werden in der gemeinsamen Dev-Seite `/asset-lab.html` über den zentralen Objektkatalog zugänglich gemacht. Das gilt für Fahrzeuge, Infrastruktur, Gebäude und andere Objekte am Gleis; keine separate Testseite pro neuem Objekt als Standard.
- Objektdefinitionen liefern Bauart/Variante, metrischen Maßstab, Anker/Bauteile und die passende Darstellung. Neue Einträge erweitern den Katalog; die Arbeitsfläche und ihre Auswahl-, Platzierungs- und Ansichtsbedienung bleiben gemeinsam.
- Visuell prüfen: Größe zum Gleis, Anker/Höhen, Verdeckung, Drehung/Spiegelung, beide Fahrzeugausrichtungen sowie relevante Varianten und Animationszustände. Bei Lok/Tender teilen sich Spiel und Testseite dieselben Bauteil- und Füllankerdefinitionen. Keine dauerhaft auseinanderlaufenden Vorschaukopien.
- Grafikprüfungen im Testgleis ergänzen die regulären Checks. Relevante Transformations-, Richtungs-, Kurven-, Anschluss- und Zustandsinvarianten in Vitest und die tatsächliche Bedienung/Verdrahtung in Playwright absichern; Sichtprüfung vor Abschluss durchführen und Grenzen dokumentieren. Keine langen Fahrten für Browserprüfungen abwarten.
- Entwürfe und Vorschauzustände verändern keine Spielstände oder Betriebsfreigaben. Bauteilmaße und Anker schreibt nur der Asset-Editor über „Lokal speichern“ im Dev-Server in die Parameterdatei, ohne Commit; die Änderung wird im git diff geprüft. Automatisches Schreiben ins Spiel oder Repository bleibt ausgeschlossen.

## Fahrzeuge im Asset-Editor

Jedes neue Fahrzeug ist ab dem ersten Commit im Asset-Editor bearbeitbar. Schritte und Dateien in `docs/MODULAR_GRAPHICS.md` („Neues Fahrzeug im Asset-Editor“).

- Fahrzeuge bestehen aus modularen `Part`s und werden über `placeAssembly` platziert; Spiel, Porträt, Testgleis und Editor nutzen denselben Aufbau.
- Eine feste Wurzelkennung ist die Familie (`t18`, `s36`, `beer`); alle Varianten und Klassen eines Modells teilen sie, keine eigene Wurzel je Variante wie früher `beer`/`beer-cab`.
- Bauteilkennungen sind stabil und je Variante eindeutig. Werden platzierte Teile umbenannt (Paare, Kopien), tragen sie ihre Ursprungskennung in `base` wie beim HH-Paar.
- Teile mit Körpern sind nur um Vielfache von 90° gedreht; Ausnahmen bleiben im Editor gesperrt und werden in `docs/MODULAR_GRAPHICS.md` genannt.
- Eine leere `src/rendering/params/<familie>.params.json` ist in `src/rendering/param-files.ts` eingetragen; ein Eintrag im Editor-Katalog macht das Fahrzeug sichtbar.
- Das Fahrzeug bleibt im Eckpunktbudget (`tests/unit/render-budget.test.ts`, Wagenbudget des Editors).
- `tests/unit/asset-editor-catalogue.test.ts` und `tests/unit/part-overrides.test.ts` bleiben grün.

## Abnahme und Veröffentlichung von Grafikänderungen

- Grafikänderungen erst nach ausdrücklicher Abnahme des konkreten Grafikstands durch den Nutzer pushen oder veröffentlichen. Frühere Push-Freigaben gelten nicht pauschal für neue Grafikänderungen.
- Grafikänderungen bis dahin lokal vorbereiten und prüfen. Eine sichtbare Vorschau beziehungsweise das lokale Testgleis zur Abnahme vorlegen; erfolgreiche Tests ersetzen die Abnahme nicht. Keine automatische Veröffentlichung dieser Grafikänderungen vor der Abnahme starten.
- Diese Abnahmepflicht gilt nur für Grafikänderungen. Für andere Änderungen gelten die jeweiligen Freigaben des Nutzers.

## Umfang

- Reversible Detailentscheidungen selbst treffen.
- Kein vollständiger Gleiseditor in diesem Vertical Slice.
- Einziger Server ist die Streckenstelle für gemeinsame Partien (Laravel unter `server/`, #14). Keine Konten, kein Chat, kein Matchmaking. Das Einzelspiel läuft ohne Server und bleibt davon unberührt.
