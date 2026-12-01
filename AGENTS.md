# Entwicklungsregeln

- TypeScript Strict Mode beibehalten. Simulation darf weder React, PixiJS noch DOM importieren.
- Änderungen des Spielzustands nur über typisierte Commands im Worker. Darstellung liest Snapshots.
- Metrische Einheiten: Meter, Sekunden, Kilogramm bzw. ausdrücklich dokumentierte Fahrzeugdaten in Tonnen, kW, kN und km/h. `fuel` bezeichnet bei der T3 Kohle in kg; Kosten sind noch abstrakte Spielwerte. Fahrzeugbewegung verwendet ausschließlich m/s.
- Fahrzeug-IDs bleiben beim Kuppeln, Teilen und Laden erhalten. Geordnete Verbandspfade sind die Quelle der Fahrzeugpositionen.
- Bei Gleisgeometrie, Weichen, Bewegung und Rangieroperationen relevante Invarianten testen: keine Überlappungen, keine Positionssprünge, gültige Übergänge und vollständiger Fahrzeugbestand.
- Gleise besitzen zusammengesetzte Kurven mit adaptiver Längentabelle. Tangenten und projektinterne Radiusgrenzen prüfen. Kreuzungen besitzen gemeinsame Sicherungsressourcen, dürfen aber keine topologischen Abbiegeübergänge erzeugen.
- Historische Darstellung: Preußen um 1920, T3 und passende Güterwagen. Quellen und bewusste Vereinfachungen in `docs/HISTORICAL_REFERENCE.md` pflegen. Signalbilder aus autorisierter Fahrt ableiten; kein rein dekoratives Fahrtbild.
- Feste 50-ms-Schritte. Keine Abhängigkeit von Rendering-Framerate oder unkontrollierten Zufallszahlen.
- Keine externen Grafik- oder Schrift-Assets. Prozedurale Darstellung verwenden.
- Vor Abschluss: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:e2e`. Änderungen mit `pnpm format` formatieren. Dokumentation und STATUS aktuell halten.
- Spielstandformat: Es wird nur die aktuelle Version geladen (derzeit v23, `SAVE_VERSION`); ältere Spielstände werden mit klarer Meldung abgewiesen, es gibt keine Migration. Formatänderungen erhöhen die Version. Unbekannte Netze werden abgewiesen. Fixtures für Kreuzungstests nicht nachträglich verändern.
- Reservierungen atomar vor der Abfahrt erwerben; Geräumte Ressourcen nach der letzten Fahrzeugkante freigeben. Auflösen vor Abfahrt, nach Stillstand oder nach Räumung aller Weichen/Kreuzungen erlauben; während der verbleibenden Fahrt den Restfahrweg und die Signalerlaubnisse bis zum Halt schützen. Fahrzeugbelegung schützt Weichen/Kreuzungen auch nach Auflösung. Direkte Weichenbedienung und Hebelbank verwenden dieselbe autoritative Sperrprüfung.
- UI-Fahrten verwenden laufende Fahraufträge (`journey`): Zielwahl genügt, Fahrweg atomar reservieren und bei Freigabe selbstständig fahren. Vor Halt zeigenden Signalen warten, Ziel behalten und nach erneuter Prüfung weiterfahren. Am Ziel/Kuppelhalt den Auftrag beenden und die Fahrzeugreservierung freigeben (im manuellen Stellwerk bleibt die befahrene Stellwerksfahrstraße bestehen, siehe `preparedRoutes`). Alte explizite Plan-/Set-/Start-Commands bleiben für historische Stände und Kernprüfungen verfügbar.
- Normales Anhalten verwendet die Betriebsbremsung mit endlichem Bremsweg. Soforthalte sind ausschließlich Fehler-Sicherungsmaßnahmen und dürfen keine normalen Bewegungen ersetzen.
- Reversible Detailentscheidungen selbst treffen. Kein Backend, Multiplayer oder vollständiger Gleiseditor innerhalb dieses Vertical Slice.

- Betriebsart ist autoritativ am Verband und in der Reservierung gespeichert. Beim Rangieren keine Hauptsignalerlaubnis erzeugen; Gleissperrsignale bleiben maßgebend. Zugfahrten dürfen nicht auf einen Kuppelhalt verkürzt werden. Betriebsart während einer Festlegung nicht ändern.
- Lokdienste nur im Stillstand ohne Fahrstraße und am passenden physischen Versorgungsstand. Kohle/Reparatur nur für die einzelne Lok im Schuppen, Wasser zusätzlich am Bahnsteig. Zeitfortschritt ausschließlich im festen Simulationstakt; aktive Dienste speicherbar halten.

- Der automatische G8.1-Streckendienst verwendet dieselben Commands und Reservierungsprüfungen wie Spielerfahrten. Keine Belegungs-/Signalsperre umgehen. Besuchsfahrzeuge nur am äußeren Streckenrand erzeugen und ihre IDs beim Zustellen/Abholen erhalten. Gemeldete Abholzüge vor manuellen Kuppel-/Teilbefehlen schützen; bei fremden Fahrzeugen im Abholgleis warten.

- `weight` ist Leermasse in Tonnen, `load` ist Ladungsmasse in Tonnen (Kapazität ebenfalls t). Auftragsfortschritt und Ladungsmasse müssen übereinstimmen. Ladearbeiten nur bei Stillstand ohne Fahrstraße vollständig in der passenden Ladezone; bewegende/Kuppel-/Teilbefehle müssen sie schützen. Abholreife nur für erledigte Wagenaufträge.
- Stellwerksmodus ist global und persistent. Automatisches Stellen prüft alle Weichensperren vorab und nimmt Stelländerungen bei fehlgeschlagener Festlegung zurück. Manuell stellt der Spieler Weichen und Signalhebel; G8.1 und T11 fahren bei gültiger Freigabe selbstständig.

- Vorbereitete Fahrstraßen (`set`) erlauben die Bedienung ihrer Signalhebel. Vor Start Haltanforderungen erneut prüfen. Die T3 darf bis fünf Meter vor das nächste zuständige Halt zeigende Signal vorziehen; Ziel speichern und in beiden Stellwerksmodi nach erneuter konfliktfreier Prüfung fortsetzen.
- G8.1- und T11-Umläufe verwenden Betriebszeit, stabile Fahrzeugidentitäten und physische Streckengrenzen. Externe Fahrzeuge bleiben gespeichert, belegen und rendern jedoch keine Bahnhofsgleise. Neue Streckendienste warten außerhalb auf den aktiven Besuchszug.

- Auftragsunabhängige Vorbereitungen liegen in `preparedRoutes`, sichern reale Abschnitte/Weichen und werden bei Konflikten wie Fahrzeugfahrstraßen behandelt. Eine passende spätere Fahrt übernimmt sie atomar; fehlgeschlagene Buchungen behalten die Vorbereitung. Signalhebel bleiben bis zur aktiven Fahrt bedienbar. Im Automatikmodus entfällt die Vorbereitung mit der Übernahme. Im manuellen Stellwerk bleibt sie als befahrene Fahrstraße (`usedBy`) mit allen Weichen-, Abschnitts- und Kreuzungssperren bestehen, bis der Spieler sie auflöst; sie schützt gegen alle anderen Fahrten, erteilt keine weitere Fahrerlaubnis und lässt nur den durchgefahrenen Verband weiterfahren.

- Bahnsteiggleis-Ausfahrsignale P1/Q1 stehen auf g1 vor W04/W01. Gruppensignale P/Q stehen auf cd2/ab vor der Einmündung der Übergabegruppe ins Hauptgleis. Die Fahrwege des Bahnsteiggleises dürfen keine Gruppensignalerlaubnis erzeugen.

- Fahrstraßenvorbereitung ohne Auswahlfelder aus der aktuellen Weichenlage erkennen. `lockDetectedRoute` berechnet den Weg autoritativ neu und verändert keine Weiche. Manuelle Signalfreigabe benötigt eine verriegelte Fahrstraße; deren Startsignal bleibt nach dem Sperren bis zur Bedienung auf Halt.

- Stellwerks-UI als horizontale Leiste unter der Karte: Weichenhebel, Signalhebel und rechts kompakte Fahrstraßenschalter (z. B. N – Gl1). Keine Auswahlformulare zur Fahrstraßenvorbereitung; Details über Beschriftung/Tooltip und örtliche Reiter zugänglich halten.

- Stellwerkszuordnung und Haupt-/Rangiersignal-Verknüpfungen zentral über `interlocking-system.ts` ableiten. Alle vier Stellwerke verwenden denselben Fahrstraßenkatalog und dieselben Sperrprüfungen; keine Distanzheuristik als Freigabegrundlage.
- Kartenoptionen im Popup „Ansicht & Stellwerk“: Fahrstraßen nur bei Hover über den Schalter, Signale/Weichen nur bei Hover über den Hebel im ausgewählten Stellwerk markieren. Fahrstraßentasten in zwei schmalen Reihen; normal lesbare weiße Gebäudeschilder, keine schwebenden Weichen-/Signalnamen.

- Kombinierte Signalstelle F/SpO: SpO steht in Einfahrtrichtung vor F. Zugfahrten werden allein durch F geführt; SpO bleibt für Rangierfahrten maßgebend. Unabhängige Gleissperrsignale wie SpI gelten weiterhin für beide Betriebsarten.
- Haltepunkte sind gerichtete Gleismarker (`network.stopMarkers`): Halttafeln bestimmen Fahrstraßenziele sowie T11-/G8.1-Halte, Rangierhalttafeln (Ra 10) begrenzen Rangierfahrten, Prellböcke mit Haltscheibe (Sh 2) begrenzen jede Fahrt. Keine neuen festen Haltepunkt-Meterwerte im Code.
- Streckenblöcke West/Ost (`lineBlocks`) führen Erlaubnisrichtung und Rückblock. Fahrten auf die Strecke benötigen die passende Erlaubnis (Nachbarbahnhof stimmt derzeit immer zu, wenn die Strecke frei ist); eine ausgefahrene Fahrt hält den Block bis zum Rückblock nach fester Fahrzeit besetzt. Besuchszüge bleiben bis zur Mehrzug-Disposition (#4) nacheinander.

- Keine Kommentare im Code (Produktiv- und Testcode, auch CSS). Ausnahme sind Werkzeug-Direktiven wie `eslint-…`, `@ts-…` oder `prettier-ignore`. Erklärungen gehören in Commit-Nachrichten und `docs/`.
- Codeumfang im Produktivcode (`src/`): Funktionen höchstens 30 Zeilen (Ziel 20–30), Dateien höchstens 400 Zeilen. Tests sind davon ausgenommen. `pnpm lint` (auch in der Pages-Pipeline) prüft Kommentare und Größen als Fehler (`eslint.config.js`, `scripts/check-css.mjs`). Große Module werden in thematische Teildateien aufgeteilt; die ursprünglichen Modulpfade exportieren weiter dieselben Namen.
- Fahrstraßen tragen Flankenschutz (`flankSwitches`, `flankSignals`): Für jede befahrene Weiche wird der nicht befahrene Zweig bis zu einem zur Weiche zeigenden Gleissperrsignal (Halt) oder einer Schutzweiche (abweisende Lage) im Nahbereich verfolgt. Schutzelemente werden atomar mit der Fahrstraße gesichert, im Automatikmodus mitgestellt, und erst mit der geschützten Weiche freigegeben. Elemente anderer Stellwerke gelten als Zustimmung dieses Stellwerks.
