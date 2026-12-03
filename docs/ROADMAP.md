# Entwicklungsphasen

- **Phase 0 – Foundation:** umgesetzt: Strict TypeScript, Vite, React, PixiJS 8/WebGL, Worker, fester Takt, Commands/Snapshots/Events, Kamera, Testinfrastruktur, versioniertes Spielstandformat (nur aktuelle Version, keine Migration) und lokale Speicherung.
- **Phase 1 – Infrastructure:** Slice umgesetzt: vorbereiteter Graph, zusammengesetzte tangentiale Bögen, adaptive Kurvenlängen, Radiusprüfung, Zungen/Herzstücke/Radlenker, neun Weichen und beidseitige Gleisharfe, getrennte Industrie-Stumpfgleise ohne Werkskreuzung, Inspektion und gerichtete Wegfindung. Offen: Gleiseditor, Klothoiden, DKW/EKW, Baukosten, Elektrifizierung und Streckenklassen.
- **Phase 2 – Rolling Stock:** Slice umgesetzt: persistente T3 und sechs zeitgenössische Güterwagen, geordnete Verbände, Belegungen, Bewegung, massenabhängige Beschleunigung, endlicher Bremsweg und Richtungswechsel. Fahrzeugkatalog mit allen preußischen Lokgattungen und Wagenbauarten 1880–1920, sieben einsetzbare Lokbauarten (#15). Offen: Beschaffung, detaillierte Haftungs-/Bremsphysik.
- **Phase 3 – Shunting:** Slice umgesetzt: Kuppeln, Teilen, Ziehen, Schieben und Abstellen. Offen: zusammengesetzte Rangieraufträge, automatisiertes Umsetzen und umfassende Mehrzug-Disposition.
- **Phase 4 – Signalling:** Grundlage umgesetzt: atomare Fahrstraßenreservierungen, Konflikt-/Gegenfahrschutz, auftragsunabhängige Fahrstraßenfestlegung, Signalfreigabe, selbstständige Weiterfahrt und Auflösung und örtliche Hebelstellwerke, auftragsunabhängige Signal-Gleis-Vorbereitung sowie animierte Formhaupt-/Gleissperrsignale, Weichenlaternen und ein Gruppenausfahrsignal für drei Übergabegleise sowie getrennte Zug-/Rangierbetriebsarten, Gleisfreimeldung mit Blöcken, Streckenblöcke West/Ost mit Rückblock, Blockstelle Lindenau mit selbsttätigen Blocksignalen, Flankenschutz und Stellwerkszustimmung. Offen: durchgängige Vorsignalketten und vollständiger Stellwerksverschluss.
- **Phase 5 – Logistics:** Slice umgesetzt: feste Wagenaufträge, geeignete Wagenbauarten, physische Ladezonen, zeitgesteuertes Be-/Entladen, echte Ladungsmasse und Abholreife. Offen: variable Warenketten, Wirtschaft, Auftragsvergütung und weitergehende Leerwagendisposition.
- **Phase 6 – Economy and Maintenance:** Slice umgesetzt: physisch erreichbare Lokstation, Kohle/Wasser/Reparatur als zeitgesteuerte Dienste, Wasserkran vor dem Bw-Schuppen und einfacher Verschleiß. Offen: Budget, Beschaffung, Energie/Personal/Infrastruktur und Werkstattkapazitäten.
- **Phase 7 – Automation:** Slice umgesetzt: anforderbare G8.1 mit gesicherter Lieferung, Umsetzen und Abholung eines vom Spieler gemeldeten Wagenzugs. Wiederkehrende Güterübergaben und Personenzüge als Zugleistungen mit Zugnummer, Gattung, Fahrplan, Rangfolge und wählbarer Lok umgesetzt (#26, #27, #4). Schnellzüge fahren ohne Halt durch, Durchgangsgüterzüge werden in der Gleisharfe überholt, Militärsonderzüge kommen angekündigt außer Plan, Nachbarbahnhöfe nehmen Züge nur mit freiem Gleis an (#28). Offen: Rangierplanung als eigenständiges Suchproblem, Zugbildung und automatisierte Transportketten.

## Empfohlener nächster Schritt

1. Erlöse und Betriebskosten auf der umgesetzten Warenwirtschaft (#6).

## GitHub-Backlog

Die Issues beschreiben Umfang, Abnahmekriterien und Abhängigkeiten.

- ~~[Gleisfreimeldung und konkrete Wartegründe im Stellwerk anzeigen](https://github.com/Skanky0815/IronJunction/issues/1)~~ · erledigt
- ~~[Streckenblöcke für Westhafen und Lindenau einführen](https://github.com/Skanky0815/IronJunction/issues/2)~~ · erledigt
- ~~[Stellwerkszustimmung und Flankenschutz für gemeinsame Fahrwege ergänzen](https://github.com/Skanky0815/IronJunction/issues/3)~~ · erledigt
- ~~[Fahrplanprioritäten und Mehrzug-Disposition für T11 und G8.1 aufbauen](https://github.com/Skanky0815/IronJunction/issues/4)~~ · erledigt
- ~~[Vorbildrecherche: Zuggattungen und Betriebsverfahren um 1920](https://github.com/Skanky0815/IronJunction/issues/26)~~ · erledigt
- ~~[Zugleistungen und Lokumläufe statt fest lokgebundener Dienste](https://github.com/Skanky0815/IronJunction/issues/27)~~ · erledigt
- ~~[Weitere Wagenbauarten, Fahrzeugvarianten und Lokomotiven ergänzen](https://github.com/Skanky0815/IronJunction/issues/15)~~ · erledigt
- ~~[Durchfahrende Züge, Überholungen und Sonderverkehre](https://github.com/Skanky0815/IronJunction/issues/28)~~ · erledigt
- ~~[Seitenleiste, Shift-Beschriftungen und Fahrzeugdetails](https://github.com/Skanky0815/IronJunction/issues/29)~~ · erledigt
- ~~[Fahrzeug-Sprites werden beim Kuppeln gestreckt](https://github.com/Skanky0815/IronJunction/issues/30)~~ · erledigt
- ~~[Warenbestände, Produktion und bedarfsabhängige Wagenaufträge ergänzen](https://github.com/Skanky0815/IronJunction/issues/5)~~ · erledigt
- [Budget, Auftragsvergütung und laufende Betriebskosten einführen](https://github.com/Skanky0815/IronJunction/issues/6) · Mittel
- [Fahrzeugbeschaffung, Wartungsintervalle und Werkstattkapazität ergänzen](https://github.com/Skanky0815/IronJunction/issues/7) · Mittel
- [Mehrstufige Rangieraufträge als bearbeitbare Auftragsketten anbieten](https://github.com/Skanky0815/IronJunction/issues/8) · Mittel
- ~~[Portale an Streckenenden: feste Verbindung zu Nachbarszenen](https://github.com/Skanky0815/IronJunction/issues/38)~~ · erledigt
- ~~[Realistische Gleisabstände im Bahnhof und in den Gleisharfen](https://github.com/Skanky0815/IronJunction/issues/146)~~ · erledigt
- ~~[Browsertests beschleunigen und Grafikprüfungen ins Testgleis verlagern](https://github.com/Skanky0815/IronJunction/issues/145)~~ · erledigt
- [Kameraverfolgung für ausgewählte Lokomotiven und Wagenverbände](https://github.com/Skanky0815/IronJunction/issues/147) · Mittel
- [Fahrzeuge direkt über anklickbare Kupplungen kuppeln und entkuppeln](https://github.com/Skanky0815/IronJunction/issues/31) · Mittel
- [Zugschlusszeichen am letzten Fahrzeug bei Zugfahrten](https://github.com/Skanky0815/IronJunction/issues/32) · Mittel
- [Schlepptender separat entlang der Gleisgeometrie führen](https://github.com/Skanky0815/IronJunction/issues/36) · Mittel
- [Eigene Übergabelok im Bw](https://github.com/Skanky0815/IronJunction/issues/37) · Mittel
- [Grafikübersicht: Fahrzeugbaukasten, animierte Signale und Wasserkran](https://github.com/Skanky0815/IronJunction/issues/39) mit Baukasten [#33](https://github.com/Skanky0815/IronJunction/issues/33) und Detail-Issues · Laufend
- [Automatische Rangierplanung, Zugbildung und Leerwagendisposition ergänzen](https://github.com/Skanky0815/IronJunction/issues/9) · Später
- [Validierten Gleisbau-Editor für eigene Betriebsstellen entwickeln](https://github.com/Skanky0815/IronJunction/issues/10) · Später
