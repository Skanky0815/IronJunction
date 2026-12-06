# ADR 0021 – Testebenen statt geladener Spielstände

Status: angenommen, 2026-12-05.

Browsertests stellten ihren Ausgangszustand bisher über `loadScenario` her: Spiel mit Falkenried starten, Karte vollständig aufbauen, einen Spielstand in IndexedDB schreiben, ihn über das Optionsmenü laden, auf den Lade-Toast warten und die Karte für denselben Netzstand erneut zeichnen. In [Pages #116](https://github.com/Skanky0815/IronJunction/actions/runs/47562386842) liefen drei Tests schon vor ihren eigentlichen Prüfungen in den gemeinsamen Lade-Timeout (#160).

Entscheidung:

- **Eigene kleine Ebenen:** Eine Testebene ist ein vollständiger `GameState` mit eigenem, kleinem Netz. Sie entsteht unter `src/test-levels` aus denselben Bausteinen wie Falkenried: Geometrie, Fahrzeugfabriken und Commands. Sie beschreibt nur den Startzustand. Gleis, Fahrzeugmodelle, Auswahl, Kamera und Simulation sind die des Spiels.
- **Direkter Start:** `/?testebene=<id>` schickt die Kennung im `start`-Auftrag an den Worker, der die Ebene statt Falkenried erzeugt. Es gibt keinen IndexedDB-Umweg und keine Speichervalidierung, denn diese lehnt fremde Netze weiterhin ab. Sobald die Karte die Ebene aufgebaut hat, trägt sie `data-test-level`. Tests warten darauf und auf das erste gezeichnete Bild.
- **Nur Dev und CI-Testbuild:** `__TEST_LEVELS__` ist im Dev-Server und im Build mit `E2E_BUILD=1` wahr, sonst falsch. Im Produktionsbuild entfernt Vite den Code. Das Plugin `without-test-levels` lässt jeden Produktionsbuild scheitern, in dessen Bundles oder Worker noch Testebenen-Code steckt.
- **Anlagen folgen dem Netz:** In einer Testebene fehlen Landschaft, Bahnhof, Bw-Gebäude, Beschriftungen und Industrieflächen. Wasserkran, Bekohlung und Schotterwerk erscheinen dagegen, sobald ihr Gleis im Netz liegt (`shed` bzw. `mine`). Darstellung, Klick und Zeiger-Cursor nutzen dafür dieselben Prüfungen aus `world-view-facilities.ts`. Simulationsfunktionen liefern für fehlende Gleise leere Standorte. Ein Wagenauftrag zu einer Ladestelle, die es nicht gibt, ist nie in der Ladezone. `levelState` übernimmt nur Aufträge für Fahrzeuge der Ebene.
- **Eine Datei je Ebene:** Jede Ebene liegt unter `src/test-levels/levels/<id>.ts` und exportiert `level` mit Kennung, Kopfzeilentitel und Aufbau. `levels.ts` sammelt sie über `import.meta.glob` ein. Neue Ebenen berühren keine gemeinsame Liste, so lassen sie sich parallel anlegen. Der Baukasten `kit.ts` liefert Netz, Gleise, Weichenlage, abgestellte Verbände und den Grundzustand. Fahrzeuge, Prellböcke und Weichengeometrie kommen aus denselben Funktionen wie in Falkenried.
- **Testgleis als Grundszene:** `testgleis` besteht aus einer Zufahrt mit Vorsignal Va, zweiarmigem Hauptsignal A und Rangierhalttafel, der Stellwerksweiche W1 auf Gleis 1 und 2, der Handweiche W2 auf Gleis 3, dem einarmigen Ausfahrsignal N1, dem hohen Gleissperrsignal Sp2, einer Halttafel, Prellböcken und dem Stellwerk „Testgleis West“ mit Hebelbank. Fahrstraßen entstehen nur zu Falkenrieder Zielgleisen (`ROUTE_END_TRACKS`), deshalb gibt es dort nur die Rangierstraße Sp2 – Zufahrt; niedrige Gleissperrsignale bleiben an ihre Falkenrieder IDs gebunden, weil das Netz Teil des Spielstands ist. Darauf stehen die T3 und drei Wagen. Fahrstraßen, Hebel, Stellwerksleiste und Navigation laufen dort wie im Spiel. Der Reiter „Stellwerke“ öffnet deshalb das westlichste Stellwerk mit Weichen statt fest `Fw`.
- **Kein Speichern:** In einer Testebene wird nicht gespeichert, damit der lokale Spielstand nicht durch ein fremdes Netz ersetzt wird.

Messung „G8.1 mit Tender im Gleisbogen“, gleicher Rechner, ein Worker, je fünf Läufe:

| Aufbau                  | Dev-Server                 | gebauter CI-Preview        |
| ----------------------- | -------------------------- | -------------------------- |
| `loadScenario` (vorher) | 17,8–22,8 s, Median 19,2 s | 18,4–22,1 s, Median 19,5 s |
| Testebene (nachher)     | 4,2–5,1 s, Median 4,7 s    | 3,9–5,5 s, Median 4,9 s    |

Umgestellt sind die Kartenfälle von `g81`, `t3`, `g10`, `tail-signals`, `omk`, `sml`, `pwpost`, `pw3`, `compartment-coach`, `express-coach`, `personnel` (gerade und im Bogen), `couplers`, `camera-follow`, `water-crane`, `coal-supply` und `quarry-loading`, außerdem die Kartenfälle von `main-signals`, `distant-signals`, `ground-signals` (hohe Bauform und Stellwerksbefehl), `stop-board-art`, `switch-lanterns`, `shunting-orders`, `map-cursor` (Stellwerksgebäude), das Dock-Layout in `interlocking` und die Handweiche. Unter Last brauchten sie vorher 20–60 s je Test, mit Testebene 4–25 s. Weiter über `loadScenario` laufen nur Fälle, die den Falkenried-Bahnsteig mit Reisenden oder Signal N brauchen; in Falkenried bleiben der Smoke-Test, Blocksignale, die niedrigen Gleissperrsignale und Stellwerksfälle mit zwei Stellwerken oder fahrendem Zug.

Speichern und Laden prüft im Browser nur noch ein einziger Fall in `basics.spec.ts`: Er speichert, lädt die Seite neu und lädt den Stand wieder. Danach prüft er Tempo, Pause, die gesetzte Fahrstraße mit ihrem Signalbild, Haltetafeln und Fahrzeugmodelle. Die übrigen Specs laden nicht mehr nebenbei neu. Die Rundreise der dort geprüften Eigenschaften sichert `tests/integration/save-round-trip.test.ts` in Vitest ab.

Grenzen: Echtes Speichern und Laden bleibt als eigener Integrationsfall vom Klick bis zum wiederhergestellten Zustand bestehen. Fahrweg-, Signal- und Betriebsregeln werden weiter gegen die Spielsimulation geprüft. Eine Ebene erfindet keine Regeln, sie stellt nur Gleis und Fahrzeuge bereit. Das Grafik-Lab bleibt kein Pflicht-Einstieg für CI.

Verworfen: Falkenried nur ausblenden und das volle Netz behalten. Gleise, Signale und Drahtzüge der ganzen Welt würden weiter aufgebaut, und die Netzprüfung müsste trotzdem umgangen werden. Ebenfalls verworfen: `?aufstellung` nur für den CI-Build freischalten. Damit entfiele zwar der Ladeumweg, aber die ganze Welt würde weiter gezeichnet.
