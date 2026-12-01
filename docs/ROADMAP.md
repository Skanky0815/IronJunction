# Entwicklungsphasen

- **Phase 0 – Foundation:** umgesetzt: Strict TypeScript, Vite, React, PixiJS 8/WebGL, Worker, fester Takt, Commands/Snapshots/Events, Kamera, Testinfrastruktur, Format v22 (nur aktuelle Version, keine Migration) und lokale Speicherung.
- **Phase 1 – Infrastructure:** Slice umgesetzt: vorbereiteter Graph, zusammengesetzte tangentiale Bögen, adaptive Kurvenlängen, Radiusprüfung, Zungen/Herzstücke/Radlenker, neun Weichen und beidseitige Gleisharfe, getrennte Industrie-Stumpfgleise ohne Werkskreuzung, Inspektion und gerichtete Wegfindung. Offen: Gleiseditor, Klothoiden, DKW/EKW, Baukosten, Elektrifizierung und Streckenklassen.
- **Phase 2 – Rolling Stock:** Slice umgesetzt: persistente T3 und sechs zeitgenössische Güterwagen, geordnete Verbände, Belegungen, Bewegung, massenabhängige Beschleunigung, endlicher Bremsweg und Richtungswechsel. Offen: Beschaffung, detaillierte Haftungs-/Bremsphysik, mehrere beschaffbare Lokomotiven.
- **Phase 3 – Shunting:** Slice umgesetzt: Kuppeln, Teilen, Ziehen, Schieben und Abstellen. Offen: zusammengesetzte Rangieraufträge, automatisiertes Umsetzen und umfassende Mehrzug-Disposition.
- **Phase 4 – Signalling:** Grundlage umgesetzt: atomare Fahrstraßenreservierungen, Konflikt-/Gegenfahrschutz, auftragsunabhängige Fahrstraßenfestlegung, Signalfreigabe, selbstständige Weiterfahrt und Auflösung und örtliche Hebelstellwerke, auftragsunabhängige Signal-Gleis-Vorbereitung sowie animierte Formhaupt-/Gleissperrsignale, Weichenlaternen und ein Gruppenausfahrsignal für drei Übergabegleise sowie getrennte Zug-/Rangierbetriebsarten. Offen: Blöcke, durchgängige Vorsignalketten, Flankenschutz und vollständiger Stellwerksverschluss.
- **Phase 5 – Logistics:** Slice umgesetzt: feste Wagenaufträge, geeignete Wagenbauarten, physische Ladezonen, zeitgesteuertes Be-/Entladen, echte Ladungsmasse und Abholreife. Offen: variable Warenketten, Wirtschaft, Auftragsvergütung und weitergehende Leerwagendisposition.
- **Phase 6 – Economy and Maintenance:** Slice umgesetzt: physisch erreichbare Lokstation, Kohle/Wasser/Reparatur als zeitgesteuerte Dienste, Wasserkran am Bahnsteig und einfacher Verschleiß. Offen: Budget, Beschaffung, Energie/Personal/Infrastruktur und Werkstattkapazitäten.
- **Phase 7 – Automation:** Slice umgesetzt: anforderbare G8.1 mit gesicherter Lieferung, Umsetzen und Abholung eines vom Spieler gemeldeten Wagenzugs. Wiederkehrende Güterübergaben und T11-Personenzüge umgesetzt. Offen: Rangierplanung als eigenständiges Suchproblem, Zugbildung und automatisierte Transportketten.

## Empfohlener nächster Schritt

1. Gleisfreimeldung im Stellwerk: freie, belegte und reservierte Abschnitte mit eindeutigen Wartegründen sichtbar machen.
2. Streckenblöcke und Schutz der Bahnhofsköpfe für wiederkehrende Züge, anschließend Fahrplanprioritäten und Disposition.
3. Warenwirtschaft mit Erlösen, Betriebskosten und Beständen auf den funktionierenden Wagenaufträgen aufbauen.

Laufende Fahraufträge fahren nach Signalfreigabe in beiden Stellwerksmodi selbstständig weiter. Automatische Rangierplanung bleibt ein späterer Baustein.

## Erledigter Nutzer-Folgeschritt

Realistische Gleisgeometrie mit Weichenbögen, Zungen, Herzstücken und Kreuzung wurde in 0.3.0 umgesetzt. Im selben Schritt ergänzt: preußisch geprägte Form-/Gleissperrsignale um 1920, T3 und zeitgenössische Güterwagen. Quellen und Vereinfachungen stehen in `HISTORICAL_REFERENCE.md`.

## GitHub-Backlog

[Roadmap-Übersicht mit Arbeitsreihenfolge](https://github.com/Skanky0815/IronJunction/issues/11). Die Detail-Issues beschreiben Umfang, Abnahmekriterien und Abhängigkeiten.

- [Gleisfreimeldung und konkrete Wartegründe im Stellwerk anzeigen](https://github.com/Skanky0815/IronJunction/issues/1) · Hoch
- [Streckenblöcke für Westhafen und Lindenau einführen](https://github.com/Skanky0815/IronJunction/issues/2) · Hoch
- [Stellwerkszustimmung und Flankenschutz für gemeinsame Fahrwege ergänzen](https://github.com/Skanky0815/IronJunction/issues/3) · Hoch
- [Fahrplanprioritäten und Mehrzug-Disposition für T11 und G8.1 aufbauen](https://github.com/Skanky0815/IronJunction/issues/4) · Hoch
- [Warenbestände, Produktion und bedarfsabhängige Wagenaufträge ergänzen](https://github.com/Skanky0815/IronJunction/issues/5) · Mittel
- [Budget, Auftragsvergütung und laufende Betriebskosten einführen](https://github.com/Skanky0815/IronJunction/issues/6) · Mittel
- [Fahrzeugbeschaffung, Wartungsintervalle und Werkstattkapazität ergänzen](https://github.com/Skanky0815/IronJunction/issues/7) · Mittel
- [Mehrstufige Rangieraufträge als bearbeitbare Auftragsketten anbieten](https://github.com/Skanky0815/IronJunction/issues/8) · Mittel
- [Automatische Rangierplanung, Zugbildung und Leerwagendisposition ergänzen](https://github.com/Skanky0815/IronJunction/issues/9) · Später
- [Validierten Gleisbau-Editor für eigene Betriebsstellen entwickeln](https://github.com/Skanky0815/IronJunction/issues/10) · Später
