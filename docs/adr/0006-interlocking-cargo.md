# ADR 0006: Stellwerkswahl, Wagenaufträge und erster Signalhalt

Status: angenommen · 30. November 2026

Der Nutzer möchte manuelle und automatische Stellwerksbedienung wählen und anschließend tatsächliche Wagenaufträge mit Be-/Entladung. Als Ergänzung soll die G8.1 bis an ihr erstes Signal vorfahren.

Der globale und persistente Stellwerksmodus wird nur ohne bestehende Fahrstraßen gewechselt. Automatik berechnet den gerichteten Fahrweg unabhängig von aktuellen Weichenlagen, prüft alle Weichensperren vorab und stellt nur benötigte Weichen. Bei fehlgeschlagener Reservierung werden alle Stelländerungen zurückgenommen. T3-Start und Auflösung bleiben explizit. Für die G8.1 übernimmt Automatik die gesamte Fahrstraßenbedienung. Manuell fordert der Lokführer ein Ziel an, während der Spieler Weichen, Festlegen, Start und Auflösung bedient. Der Lokführer behält die Verantwortung für seine Rangiermanöver und Fahrzeugzuordnung.

Die freie Anfahrt aus Lindenau endet in beiden Modi fünf Meter vor dem ersten Hauptsignal N. Der normale Fahrbefehl reserviert diesen Abschnitt ohne Weichenstellung oder Hauptsignalerlaubnis. Nach dem Halt wird seine Reservierung aufgelöst. Die Einfahrt ab dort benötigt eine gesicherte Fahrstraße und gegebenenfalls manuelle Bedienung; Hp 0 wird nie überfahren.

Wagenaufträge sind fest an persistente Fahrzeug-IDs gebunden und enthalten Ort, Ladeart, Material, Solltonnen, Dauer und Zustand. Ursprüngliche gedeckte Wagen starten mit Stückgut zur Entladung; offene und neu gelieferte gedeckte Wagen erhalten Schotter-/Holz-Ladeaufträge. `Vehicle.weight` ist Leermasse, `Vehicle.load` Ladungsmasse, jeweils in t. Laden/Entladen setzt vollständigen Aufenthalt in der richtigen Ladezone und Stillstand ohne Fahrstraße voraus. Bewegung, Kuppeln, Teilen und Lokdienste bleiben während Arbeiten gesperrt. Die feste Simulation interpoliert Restzeit und Tonnen; alle geeigneten Wagen eines Verbands werden parallel bedient.

Die G8.1-Fertigmeldung prüft jetzt abgeschlossene Wagenaufträge. Ein leerer entladener Wagen kann ebenso abholbereit sein wie ein beladener Wagen. Wirtschaftliche Abrechnung und wiederkehrende Aufträge sind nicht Teil dieses Schritts.

Format v6 versioniert Stellwerksmodus, Aufträge und Ladungsmasse. V5 erhält neue Aufträge aus leerem Bestand; bereits akzeptierte Abholmeldungen bleiben durch entsprechend erledigte Aufträge gültig. Aktive Wege, Fahrzeugidentitäten und Lokdienste bleiben erhalten. V6 validiert Auftragssollwerte, Zuordnung, Kapazität, Fortschritt/Masse und die Standorte laufender Arbeiten. Aktive Ladeprozesse und manuelle Fahrwegwünsche bleiben deterministisch fortsetzbar.
