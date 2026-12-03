# Grafikbaukasten: Wasserkran als erster Prototyp

Abnahme über `/water-crane-review.html`, auch im Produktionsbuild. A01 Ruhe, A02 Schwenken, A03 Füllen, A04 interaktive Bewegung mit Zeitregler, B01 auseinandergezogene Teile, B02 Maßvergleich mit der bestehenden T3. Die Abnahme steuert ausschließlich ihre eigene Vorschau, niemals einen Spielstand. Der Kran ist in der Bahnhofskarte am Bahnsteig und an der Lokstation eingebaut.

## Gemeinsame Grundlage

`src/rendering/modular/assembly.ts` beschreibt Bauteile in Metern: stabile ID, vorausgehendes Elternteil, lokaler Ursprung, Drehwinkel, optionale benannte Drehantriebe, Geometrie und lokale Anker. Eltern werden vor Kindern definiert; fehlende Eltern und doppelte IDs werden abgewiesen. Elternwinkel und Kindursprünge werden zusammengesetzt; ein Auslaufanker folgt damit derselben Transformation wie die sichtbare Geometrie. `project` ist die gemeinsame parallele Kartenprojektion. Keine Simulation hängt von Pixi oder der Bildrate ab.

`mesh.ts` erzeugt Flächen aus Quadern und Rohren, sortiert deren Tiefe und verwendet feste Materialbeleuchtung. Es erzeugt keine Schlagschatten. `water-crane-model.ts` ist die erste Bauartdefinition mit Fundament, Säule, Ventil, Ausleger und Schlauch; keine generische Fahrzeug-, Personal- oder Signalsteuerung wird vorweggenommen. Texturmodule und belegte Gelenkvarianten bleiben offen. Dieser Prototyp schließt das Zwei-Wagen-MVP aus #33 nicht ab.

## Zustand und Einbau

`water-crane-state.ts` liest bestätigte Dienstart/Restzeit und physische Fahrzeugpositionen. Die Phasen entstehen deterministisch aus der Restzeit des bestehenden 45-s-Dienstes. Der Kranausleger dreht sich in der Grundrissebene; das Rohr wird anschließend projiziert. Der Schlauch kann die kleine radiale Differenz zum vorläufigen T3-Anker ausgleichen, wird beim Schwenken nicht zum zukünftigen Weltziel quer gezogen. Bei fehlendem Anker, falschem Standort oder unerreichbarer Geometrie erscheint kein Wasserstrahl. Der Ausleger kehrt innerhalb der Dienstzeit zurück, sodass auch direkt nach Dienstende oder Laden keine freie Nachlaufuhr nötig ist.

`world-view-water-cranes.ts` hält die Pixi-Objekte über ihre Lebenszeit. Geometrie wird nur bei geändertem Bildzustand oder Detailniveau neu gezeichnet; in Ruhe gibt es keine Animationsarbeit. Unsichtbare Kräne werden ausgeblendet und nicht neu gezeichnet. Unter drei Pixeln pro Meter entfallen kleine Armaturen. Die Karte wird ohne neue Bilddateien oder zusätzliche Downloads ergänzt. Es gibt keine neuen Commands, Ressourcen, Save-Felder oder geänderten Versorgungsbedingungen.

## Abnahme und Grenzen

- Historische Maße und Füllpunkte bleiben Annahmen, siehe `HISTORICAL_REFERENCE.md`.
- Beide Standorte, Vorwärts-/Rückwärtsausrichtung, Pause, gespeicherter Dienst, Abbruch/Ende und unerreichbarer Füllpunkt müssen sichere Zustände liefern.
- Rigidität von Ausleger und Drehpunkt, Projektion, lokale Anker und tatsächlicher Schlauchauslauf sind in Vitest geprüft.
- Playwright prüft Vorschauseite, Zeitregler und die Anbindung an einen bestätigten Wasserdienst.
- Die bestehende T3 und der neue Kran unterscheiden sich noch im Detailgrad; die Vorschau macht diese Grenze sichtbar. Bildtexturen, historische Endabnahme, weitere Bauformen und genauer vermessene Lokanker folgen nach der ersten Sichtabnahme.

## Dev-Seite mit Testgleis

`/asset-lab.html` ist eine separate, auch im Build verfügbare Arbeitsfläche mit 50 m geradem Gleis, 1,435 m Spurweite und Meterraster. Wasserkran, bestehende T3 sowie G- und O-Wagen lassen sich mehrfach platzieren, auswählen, verschieben, drehen und entfernen. Fahrzeuge rasten optional auf die Gleismitte; Wasserkräne bleiben frei platzierbar. Der Metermaßstab ist für alle Objekte derselbe. Zoom, Verschieben der Ansicht, Ankeranzeige und ein Zeitregler dienen der Sichtprüfung.

Die Kräne verwenden dieselbe Bauart, Projektion, Animation und T3-Füllankerfunktion wie die Karte. Nur die Vorschauquelle unterscheidet sich: Im Testgleis steuert der Zeitregler den Ablauf und zeigt die geometrische Erreichbarkeit zur nächsten T3, im Spiel ausschließlich ein bestätigter Lokdienst. Die Aufstellung wird unter einem eigenen lokalen Schlüssel `ironjunction.assetLab.v1` gespeichert; Daten werden beim Einlesen geprüft. Maximal 24 Objekte, keine Berührung des Spielstandes oder Simulations-Commands. Die Seite läuft nur bei Eingaben oder aktiver Vorschauanimation; bewegte Fahrzeuge, Kupplungssimulation, Kurvengleis und weitere Assetklassen sind noch nicht Bestandteil der Arbeitsfläche.

Der Ausleger kann beide Drehrichtungen durchlaufen. Die Dev-Seite bietet automatischen kürzesten Weg sowie erzwungenes Links-/Rechtsherum und den Seitenwechsel des ausgewählten Krans. Erzwungene lange Drehwege dienen nur der Geometrieprüfung; örtliche Hindernisse und historische Schwenkanschläge sind nicht modelliert. Im Spiel bleibt der kürzeste Weg zum bestätigten Füllpunkt maßgebend. Die Laterne ist ein Kind des Auslegers über dem Auslauf und zeigt ihre Stellung aus dem tatsächlichen Winkel zur Gleisachse, unabhängig von Dienstphase, Pause oder Kamerazoom.

`vehicle-service-anchors.ts` hält Füllanker je Fahrzeugmodell mit lokalen metrischen Positionen und Belegstatus. Die T3 hat zunächst zwei ausdrücklich vorläufige Kandidaten auf den beiden Seiten; der krannahe wird verwendet. Transformation und Auswahl werden von Karte und Testgleis gemeinsam verwendet, die goldenen Kreuze zeigen die Kandidaten auch in Ruhelage. Exakte Position und Anzahl der Luken sind noch vorbildgerecht zu vermessen. Schlepptender benötigen später Anker am separat geführten Tenderteil. Ein lokaler Füllanker ist kein neuer Haltebefehl: Das präzise Anhalten relativ zum Kran muss später über die autoritative Fahrzielberechnung erfolgen; die bestehende Dienst-Standorttoleranz bleibt unverändert.
