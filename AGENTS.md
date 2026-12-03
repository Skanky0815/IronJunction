# Entwicklungsregeln

Diese Datei enthält nur Arbeitsregeln, die für jede Änderung gelten. Sie wird nur angepasst, wenn sich die Arbeitsweise ändert, nicht bei neuen Features. Fachliche Details stehen in `docs/`:

- `docs/ARCHITECTURE.md`: Aufbau, Datenfluss und **Fachliche Leitplanken** (Reservierungen, Fahraufträge, Betriebsarten, Stellwerk, Signale, Blöcke, Flankenschutz, Dienste, Ladung). Vor Änderungen an `src/simulation` lesen.
- `docs/STELLWERK.md`: Bedienung und Regeln der Stellwerke aus Spielersicht.
- `docs/adr/`: Begründungen getroffener Designentscheidungen.
- `docs/HISTORICAL_REFERENCE.md`: Quellen und bewusste Vereinfachungen (Preußen um 1920).
- `docs/STATUS.md`: Stand des Spiels für Spieler, im Spiel als Handbuchkapitel „Stand“ sichtbar.

## Architektur

- TypeScript Strict Mode. `src/simulation` importiert weder React, PixiJS noch DOM.
- Spielzustand ändert sich nur über typisierte Commands im Worker; die Darstellung liest Snapshots.
- Feste 50-ms-Schritte, keine Abhängigkeit von Framerate oder unkontrolliertem Zufall.
- Metrische Einheiten (m, s, kg; Fahrzeugdaten ausdrücklich in t, kW, kN, km/h). Bewegung ausschließlich in m/s.
- Automatische Dienste (G8.1, T11) benutzen dieselben Commands und Sperrprüfungen wie der Spieler.
- Sicherheit: Reservierungen atomar erwerben, erst nach der letzten Fahrzeugkante freigeben. Normales Anhalten mit Betriebsbremsung; Soforthalte nur als Fehler-Sicherung.
- Bildassets liegen unter `src/rendering/assets` und werden nur als WebP eingebunden (verlustbehaftet, Alpha erhalten, z. B. `cwebp -q 86 -alpha_q 100 -m 6 -sharp_yuv`). Kartenbilder werden auf höchstens 64 px je Meter verkleinert (stärkster Zoom 32 × Pixeldichte 2, plus 10 % Reserve); der Faktor steht im Dateinamen (`name@0.4x.webp`), Pixi liest ihn als `resolution`, sodass Bildausschnitte und Messpunkte in Originalpixeln gültig bleiben. Den Zoom dafür nicht begrenzen. Kein PNG/JPEG in `src/`; `pnpm lint` prüft das. Was ohne Bild darstellbar ist, wird prozedural gezeichnet; fehlende Bilder fallen auf die prozedurale Darstellung zurück. Keine Webfonts.
- Boden- und Gleistexturen sind nahtlos kachelbare WebP-Kacheln mit Zweierpotenz-Seitenlänge, bei 64 px je Meter, mit Wiederholmodus und Mipmaps. Flächen bleiben Polygone mit Texturfüllung, Schotterbett und Schwellen ein Band entlang der Gleisgeometrie; Schienen, Weichenzungen und Herzstücke bleiben prozedural. Jede Textur hat einen prozeduralen Ersatz in Flächenfarbe, der auch in der Übersicht genügen darf.

## Spielstand

- Geladen wird nur die aktuelle Version (`SAVE_VERSION` in `src/persistence/save.ts`); ältere Stände werden mit klarer Meldung abgewiesen, keine Migration. Formatänderungen erhöhen die Version. Unbekannte Netze werden abgewiesen.
- Fixtures unter `src/persistence/fixtures` nicht verändern.

## Code

- Keine Kommentare in Code, Tests und CSS. Ausnahme: Werkzeug-Direktiven (`eslint-…`, `@ts-…`, `prettier-ignore`). Erklärungen gehören in Commit-Nachrichten und `docs/`.
- Produktivcode (`src/`): Funktionen höchstens 30 Zeilen, Dateien höchstens 400 Zeilen. Große Module thematisch aufteilen; der ursprüngliche Modulpfad exportiert weiter dieselben Namen. `pnpm lint` prüft das.

## Tests

- Simulationslogik und Invarianten (keine Überlappungen, keine Positionssprünge, gültige Übergänge, vollständiger Fahrzeugbestand) in Vitest prüfen (`tests/unit`, `tests/integration`).
- Playwright (`tests/e2e`) prüft nur Bedienung, Verdrahtung UI → Command und Darstellung. Keine langen Fahrten abwarten: Ausgangszustände über `loadScenario` mit Szenarien aus `tests/helpers/scenarios.ts` herstellen.
- Automatisierte Tests erst nach ausdrücklicher Abnahme des aktuellen Stands durch den Nutzer und vor dem Pushen ausführen, außer der Nutzer fordert einen Testlauf ausdrücklich an. Zwischenstände lokal im Browser zur Sichtprüfung bereitstellen; nicht bei jeder Anpassung Tests starten.
- Nach Abnahme und vor dem Pushen: `pnpm format`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:e2e`. Betroffene Dokumentation aktuell halten. `docs/STATUS.md` beschreibt nur, was das Spiel heute kann und welche Grenzen bewusst gesetzt sind, ohne Dateipfade, Issue-Nummern oder Versionsverlauf; Änderungen überarbeiten die passende Stelle, statt Absätze anzuhängen. Der Verlauf steht in Commits und Issues.

## Grafikprüfung im Testgleis

- Verbindliche Stilreferenz für neue und überarbeitete Gebäude, Infrastruktur und Ausstattung ist das vorhandene Stellwerk. `docs/art/STYLE_GUIDE.md` vor Grafikänderungen lesen. Modularität bleibt erhalten; reine Farbflächen oder nachträglich aufgestreute Punkte ersetzen keine passende Materialtiefe. Vor Abschluss direkt neben der Referenz bei gleichem metrischem Maßstab und Zoom vergleichen; Perspektive, Licht, Dachdeckung, Stein, Holz und Metall gemeinsam prüfen.
- Neue und geänderte Grafikobjekte werden in der gemeinsamen Dev-Seite `/asset-lab.html` über den zentralen Objektkatalog zugänglich gemacht. Das gilt für Fahrzeuge, Infrastruktur, Gebäude und andere Objekte am Gleis; keine separate Testseite pro neuem Objekt als Standard.
- Objektdefinitionen liefern Bauart/Variante, metrischen Maßstab, Anker/Bauteile und die passende Darstellung. Neue Einträge erweitern den Katalog; die Arbeitsfläche und ihre Auswahl-, Platzierungs- und Ansichtsbedienung bleiben gemeinsam.
- Visuell prüfen: Größe zum Gleis, Anker/Höhen, Verdeckung, Drehung/Spiegelung, beide Fahrzeugausrichtungen sowie relevante Varianten und Animationszustände. Bei Lok/Tender teilen sich Spiel und Testseite dieselben Bauteil- und Füllankerdefinitionen. Keine dauerhaft auseinanderlaufenden Vorschaukopien.
- Grafikprüfungen im Testgleis ergänzen die regulären Checks. Relevante Transformations-, Richtungs-, Kurven-, Anschluss- und Zustandsinvarianten in Vitest und die tatsächliche Bedienung/Verdrahtung in Playwright absichern; Sichtprüfung vor Abschluss durchführen und Grenzen dokumentieren. Keine langen Fahrten für Browserprüfungen abwarten.
- Entwürfe und Vorschauzustände verändern keine Spielstände oder Betriebsfreigaben. Der geplante Änderungsbericht des Ankereditors ist ein bewusster Export zur anschließenden Prüfung/Übernahme, kein automatisches Schreiben ins Spiel oder Repository.

## Abnahme und Veröffentlichung von Grafikänderungen

- Grafikänderungen erst nach ausdrücklicher Abnahme des konkreten Grafikstands durch den Nutzer pushen oder veröffentlichen. Frühere Push-Freigaben gelten nicht pauschal für neue Grafikänderungen.
- Grafikänderungen bis dahin lokal vorbereiten und prüfen. Eine sichtbare Vorschau beziehungsweise das lokale Testgleis zur Abnahme vorlegen; erfolgreiche Tests ersetzen die Abnahme nicht. Keine automatische Veröffentlichung dieser Grafikänderungen vor der Abnahme starten.
- Diese Abnahmepflicht gilt nur für Grafikänderungen. Für andere Änderungen gelten die jeweiligen Freigaben des Nutzers.

## Umfang

- Reversible Detailentscheidungen selbst treffen.
- Kein Backend, kein Multiplayer, kein vollständiger Gleiseditor in diesem Vertical Slice.
