# Technische Architektur

## Datenfluss

React → typisierter Command → Web Worker → reine Simulation → serialisierbarer Snapshot → React/PixiJS.

`shared/types.ts` definiert das Protokoll und die Domain-Daten. `simulation/` enthält Weltdefinition, Bézier-Bogenlängen, gerichtete Gleisübergänge, Dijkstra-Wegfindung, Belegung und die Command-/Tick-Engine. `motion.ts` integriert Fahrdynamik; `signalling.ts` verwaltet Reservierungen, Konflikte, Weichensperren und manuelle Auflösung. `workers/` besitzt den Zustand und arbeitet im festen 50-ms-Takt. `application/` bindet Worker und React zusammen. `rendering/` erzeugt rein prozedurale PixiJS-8-WebGL-Grafiken sowie eine lokale Kamera. `ui/` zeigt Inspektoren und sendet Commands. `persistence/` speichert in IndexedDB und prüft das versionierte Format.

Die vorgeschlagene tiefere Unterteilung nach Track, Routing, Vehicles usw. ist für diesen kleinen Slice bewusst auf wenige zusammenhängende Module reduziert. Mit zunehmender Domain-Komplexität können diese ohne Änderung der Zustandsautorität aufgeteilt werden. Dijkstra ist hier wegen der kleinen vorbereiteten Welt einfacher und liefert wie A* kürzeste zulässige Wege; eine räumliche Heuristik wird noch nicht benötigt.

## Gleise

TrackNode und TrackEdge bilden die Topologie. Jede Kante referenziert eine separat definierte TrackGeometry aus mehreren kubischen Béziersegmenten. Kreisbogennäherungen und Geraden schließen tangential an. Eine adaptive Tabelle speichert Segmentindex, Parameter und kumulierte Bogenlänge; maximal zwei Meter lange Abtastabschnitte und eine zusätzliche Fehlerschranke verfeinern die Kurve. Analytische Ableitungen liefern Tangente und numerisch ausgewerteten minimalen Krümmungsradius. TrackPosition enthält Kante, metrischen Abstand und Orientierung. Die Bogenlänge ist eine numerische Approximation, kein Abstand zwischen Endpunkten. Die Einheit der Weltkoordinaten ist ein Meter.

Eine Weiche erlaubt nur Stamm ↔ aktiver Zweig. Zweig ↔ Zweig ist ausgeschlossen. Weichen werden manuell gestellt und durch Belegung ihres geometrischen Freimeldebereichs oder eine sie berührende Fahrstraßenreservierung gesperrt. `TurnoutLayout` enthält Zungenlänge, die aus den inneren Schienenlinien bestimmte Herzstücklage und Freimeldegrenzen pro Gleisarm. Diese reichen hinter das Herzstück bis zur Trennung der Fahrzeuglichträume zuzüglich fünf Meter Sicherheitsraum. `Interlocking` gruppiert Weichen und beschreibt die Position des örtlichen Stellwerks. Die vier vorbereiteten Gruppen Fw/Fo/Ai/Bw besitzen schematische Hebelbänke. Diese senden dieselben Switch-Commands wie der Einzelinspektor.

## Geordnete Verbände

Ein Verband besitzt einen gerichteten Kantenpfad und eine Spitzenkoordinate. Alle Fahrzeuge werden mit ihrer Länge plus einem Meter Kupplungsabstand hinter der Spitze positioniert. Belegungsintervalle werden für jedes Fahrzeug auf jede berührte Kante aufgeteilt. Die Wagen folgen ihrem gespeicherten Pfad, auch wenn ihre Mitte noch auf einer anderen Kante als die Lok liegt.

Beim Richtungswechsel werden Pfad und Reihenfolge umgekehrt und die Fahrzeugorientierungen angepasst, ohne physische Fahrzeugpositionen zu verändern. Teilen erzeugt nur einen neuen Verband, niemals Fahrzeuge. Kuppeln führt geordnete Fahrzeuglisten und Pfade zusammen. Es wird nur im Stillstand und mit 0,8–1,3 m Abstand an der vorausliegenden Kupplung erlaubt; die gewöhnliche Fahrt hält exakt bei einem Meter.

## Beschleunigung und Bremsweg

Die nutzbare Anfahrkraft ergibt sich aus der Summe der Lokzugkräfte bzw. `Leistung / Geschwindigkeit`, begrenzt auf 35 % Rangier-Leistungsabruf und eine vereinfachte Rollwiderstandsbeschleunigung von 0,01 m/s². Beschleunigung ist auf 0,6 m/s² begrenzt und nimmt bei höherer Verbandsmasse ab. Die Betriebsbremse aller Fahrzeuge liefert 0,65 m/s². Dies ist ein vereinfachtes deterministisches Modell ohne pneumatische Verzögerung, Steigung oder Haftungsmodell.

Der Bremsweg beträgt `v² / (2b)`. Für jeden 50-ms-Schritt wird die höchste nächste Geschwindigkeit berechnet, die nach trapezförmiger Wegintegration noch ausreichend Bremsweg übrig lässt. Der letzte Bremsschritt kann innerhalb eines Taktes enden. Ziel und Belegungshalt werden so ohne Überschießen erreicht. Das Limit ist beim Rangieren höchstens 5 m/s und bei Zugfahrten 8 m/s, zusätzlich begrenzt durch Fahrzeuge und die strengste Gleisgrenze zwischen hinterstem Fahrzeug und Ziel. Dieser konservative Fahrwegdeckel vermeidet Geschwindigkeitsstufen an späteren langsameren Gleisen.

`Anhalten` verkürzt das Ziel auf den physikalischen Bremsweg und hält die Reservierung während des Ausrollens. Richtungswechsel, Teilen und Kuppeln bleiben bis zum Stillstand gesperrt. Sofortige Sicherungshalte existieren ausschließlich als letzte Invariantenprüfung bei beschädigten oder unerwartet ungültigen Fahrwegen.

## Fahrstraßenreservierungen

Vor dem Setzen eines Fahrziels wird ein vorgeschlagener Verbandspfad berechnet. Bei Rangierfahrten wird das Ende gegebenenfalls auf den Kuppelhalt einen Meter vor vorhandenen Wagen verkürzt. Anschließend wird die gesamte Fahrstraße atomar erworben; eine Ablehnung verändert weder Pfad noch Ziel des bestehenden Verbandes.

`RouteReservation` enthält metrische Intervalle auf Gleiskanten und Weichenverriegelungen mit Eigentümer und Freigabekoordinaten. Der reservierte Korridor reicht von der vorhandenen hinteren Fahrzeugkante bis zum Halt. Fremde Reservierungen dürfen diese Intervalle einschließlich eines Sicherheitsabstands nicht überlappen; ein Weichenbereich ist exklusiv nutzbar. Fremde Fahrzeuge in einem Weichenbereich verhindern ebenfalls die Fahrstraßenfestlegung. Dadurch sind Gegenfahrten und konfligierende Weichennutzungen ausgeschlossen. Räumlich getrennte Fahrten können gleichzeitig erfolgen.

`pruneReservation` gibt Ressourcen erst hinter der letzten Fahrzeugkante frei. Weichenbereiche enthalten weiterhin geometrischen Sicherheitsraum. `releaseRoute` darf während der Fahrt nach Räumung aller Weichen und Kreuzungen `released` setzen; die übrigen Abschnitte und Signalerlaubnisse bleiben bis zum Stillstand erhalten. Die tatsächliche Belegung schützt Weichen unabhängig davon.

Der historische explizite Ablauf verwendet `Consist.plan`, um zunächst ein Ziel vorzumerken. Neue UI-Aufträge verwenden `journey` (siehe 0.9). `setRoute` berechnet den aktuellen Fahrweg erneut und reserviert ihn atomar; Phase `set` bedeutet festgelegt, aber noch ohne Bewegung. `startRoute` wechselt zu `active`. Bei Halt bleibt die Festlegung in Phase `held` bestehen. `releaseRoute` ist bei `set` und `held` sowie bei geräumten Weichen/Kreuzungen in `active` zulässig. Der frühere `move`-Command bleibt als unmittelbarer Fahrbefehl für Kern-/Integrationstests erhalten und verwendet dieselbe Reservierungs- und Bewegungslogik; die Oberfläche benutzt den expliziten Plan-/Festlege-/Start-Ablauf.

Der Slice startet mit einer T3; ein angeforderter G8.1-Übergabezug ergänzt eine zweite Lok und sechs Besuchswagen. Konflikttests erzeugen zusätzlich Testlokomotiven und prüfen sowohl Abweisung als auch parallele Fahrten. Signalwarteziele werden gespeichert; vollständiger Flankenschutz bleibt offen.

`TrackCrossing` wird aus Schnittpunkten der geometrischen Kanten berechnet und verfeinert. Die beiden beteiligten Kanten behalten getrennte Topologie; ein Zug kann dort nicht abbiegen. Im aktuellen vorbereiteten Netz wurde die Werkskreuzung auf Nutzerwunsch entfernt. Die allgemeine Implementierung bleibt durch archivierte Netze geprüft. Ein gemeinsamer Konfliktbereich berücksichtigt den Kreuzungswinkel, vereinfachte Fahrzeuglichträume und Sicherheitsraum. `RouteReservation.crossings` verriegelt diesen Bereich exklusiv bis zur Räumung durch das letzte Fahrzeug. Der belegungsabhängige Schutz besteht darüber hinaus, solange Fahrzeuge den Bereich besetzen. Auch abgestellte Fahrzeuge verhindern eine konfliktierende Fahrt.

## Historische Signale

`Network.signals` enthält gerichtete Signalpositionen, Bauart und zugehöriges Stellwerk. `enabled` ist eine Freigabeanforderung, kein direkt gesetztes Fahrtbild. Der normale Signal-Command darf diese Anforderung nur bei freiem Signalhebel ändern. Vorbereitete Fahrstraßen erlauben Haltanforderungen und Signalbedienung. Start prüft diese erneut; die T3 kann ihre Fahrt auf fünf Meter vor das erste zuständige Halt zeigende Signal verkürzen. Fahrtbilder entstehen ausschließlich aus `RouteReservation.signals`; sie unterscheiden durchgehenden und abzweigenden Fahrweg anhand der örtlichen verriegelten Weichen. Nach Vorbeifahrt der Spitze zeigt das Signal Halt; die Signalhebelverriegelung bleibt bis zur Räumung durch den letzten Wagen erhalten. Die Gruppenausfahrsignale P/Q stehen vor W04/W01 auf den gemeinsamen Harfengleisen von Übergabe I/II/III; das Bahnsteiggleis besitzt eigene Ausfahrsignale P1/Q1. Nur das örtliche Gleissperrsignal des ausgewählten Gleises erhält eine Durchfahrterlaubnis. `Consist.movementMode` und `RouteReservation.mode` unterscheiden Rangier- und Zugfahrten. Rangierreservierungen enthalten keine Hauptsignalerlaubnisse und ignorieren deren Haltanforderung; alle Hauptsignale bleiben für diese Fahrt Hp 0. Gerichtete Gleissperrsignale gelten für beide Betriebsarten. Zugfahrten werden bei Fahrzeugbelegung abgewiesen, statt das Ziel auf einen Kuppelhalt zu verkürzen. Lokstation und Industrieanschlüsse sind Rangierbereiche; die frühere westliche Ausziehstrecke wird als Strecke nach Westhafen genutzt. Ein Moduswechsel ist nur ohne Festlegung und laufenden Dienst erlaubt.

## Darstellung der Gleise

`rendering/tracks/trackwork.ts` zeichnet versetzte Schienenlinien im Abstand von 1,435 m, Schwellen, lange gemeinsame Weichenschwellen, unterbrochene Herzstückbereiche und Radlenker. Bewegliche Zungen folgen der wirklichen Weichenstellung. `rendering/signals.ts` liest ausschließlich die abgeleiteten Signalbilder. Renderer-eigene Winkelspeicher animieren Flügel und Sperrscheiben mit der tatsächlichen Renderzeit; die Simulation bleibt vom Animationstempo unabhängig. Weichenlaternen zeigen Signal 12/13; die Inspektoranimation verwendet dieselben abgeleiteten Formstellungen. Keine Grafik verändert Gleisgraph, Fahrzeugposition oder Reservierungen.

## Zeit und Persistenz

Ein Tick beträgt 0,05 s. Tempo 8× führt acht Ticks pro Worker-Intervall aus. Render-Frames beeinflussen die Simulation nicht. Hintergrunddrosselung kann die reale Laufgeschwindigkeit verringern; es gibt bewusst keinen unbegrenzten Offline-Nachlauf. Die Simulation selbst verwendet keine Zufallsmechanik; die prozedurale Landschaft verwendet einen festen Seed.

Snapshots und Domain Events sind strukturierte Daten. Format v7 enthält Stellwerksmodus, Wagenaufträge, Ladungsmassen, Übergabedienst, Besuchsflotte und Betriebsart, Wasservorrat, laufende Lokdienste und zusammengesetzte Geometrie, Weichenlayouts, Kreuzungen, historischen Fahrzeugpark, Signalfreigabeanforderungen und Fahrstraßen einschließlich Signalerlaubnissen. Die Validierung prüft Struktur, Referenzen, Fahrzeugbestand, Koordinaten, Pfadzusammenhang und Belegungen, rekonstruiert erwartete Reservierungen und verwirft Kreuzungskonflikte sowie unzureichenden Bremsweg.

Die unveränderliche Netzwerk-Fixture aus Version 0.2 dient der Prüfung echter v1/v2-Stände. Bei Migration werden Verbände über die Position ihrer führenden Kante relativ auf die neue Geometrie abgebildet und angehalten. Ihre neuen Fahrzeuglängen bestimmen die nachlaufenden Positionen. IDs, Reihenfolge, Zustand, Kilometer- und Stundenwerte bleiben erhalten; Fahrzeugtypen und Kohlevorrat werden auf die T3-Epoche umgestellt. Nicht konfliktfrei abbildbare oder unbekannte Netze werden abgewiesen, ohne den Originalstand zu überschreiben. Eine zusätzliche unveränderliche v3-Netzwerk-Fixture schützt die vorige Geometrie. Deren geordnete Pfade werden auf die Gleisharfe abgebildet, bestehende Erlaubnisse als Zugfahrten übernommen und sämtliche Ressourcen neu berechnet. Nicht sicher übertragbare Zustände werden abgewiesen. Bekannte v4-Stände werden auf das Netz ohne Werkskreuzung übernommen und ihre Ressourcen rekonstruiert. Ein Verbandspfad über die entfernte Verbindung wird ohne Überschreiben des Originals abgewiesen. V5 wird mit neuen Aufträgen und sinnvoller Stellwerksvorgabe eingelesen; alte akzeptierte Fertigmeldungen bleiben erfüllt. Bekannte v6-Stände werden auf v7 übernommen; aktive v7-Fahrten, Ladearbeiten, Lokdienste und Streckendienste bleiben deterministisch fortsetzbar. IndexedDB-Schreiben gilt erst mit abgeschlossener Transaktion als erfolgreich.

## Lokdienste und Bahnhofsanordnung

Gleis 1 bleibt gerade. Gestaffelte Einlaufweichen und zwei innere Verteiler führen auf drei parallele Übergabegleise oberhalb der Durchfahrt. Die Ostharfe spiegelt die Westharfe. Geometrien und Freimeldebereiche werden wie im restlichen Netz geprüft. Das Lokschuppengleis ist über W07 angebunden und auf 2 m/s begrenzt.

`service.ts` prüft Standorte aus den wirklichen Fahrzeugpositionen. Kohle/Reparatur erfordern eine einzelne Lok vollständig in den letzten 60 m des Schuppengleises. Wasser ist dort sowie am Bahnsteigkran auf Gleis 1 (Lokmitte 300 ± 6 m ab Westweiche) möglich, dort auch mit Wagen. Alle Dienste erfordern Stillstand und aufgelöste Fahrstraße. `Consist.service` speichert Art und Restzeit. Währenddessen sind Fahrten, Kuppeln und Richtungswechsel gesperrt. Der feste Tick reduziert die Restzeit; am Ende werden Kohle auf 1000 kg, Wasser auf 4000 l oder Zustand auf 100 % aufgefüllt. Fahrten verbrauchen vereinfachte Kohle-/Wassermengen und erzeugen geringen Verschleiß. Kapazitäten und Dienstzeiten sind Spielparameter; Kessel und Dampfkreislauf bleiben unmodelliert.

## Stellwerksbedienung und Wagenaufträge

`GameState.interlockingMode` ist global. `interlocking.ts` berechnet einen gerichteten Fahrweg zunächst unabhängig von Weichenlagen, weiterhin ausschließlich mit Stamm/Zweig-Übergängen. Es leitet nur die tatsächlich auf dem Fahrweg benötigten Weichenstellungen ab. Alle erforderlichen Änderungen werden vor Mutation gegen Belegung und Reservierungen geprüft. Scheitert die anschließende Reservierung etwa an einem Signal, setzt `setRoute` alle automatischen Weichenänderungen zurück. Während einer Festlegung wird die Bedienungsart nicht umgeschaltet.

Historische manuelle G8.1-Fahrten speichern das nächste Ziel in `Consist.plan`; neue Fahrer verwenden laufende Aufträge (siehe 0.9). Der Spieler darf für diesen vorgegebenen Weg Festlegen, Start und Auflösen bedienen, aber nicht Ziel, Richtung oder Fahrzeuge der G8.1 manipulieren. Nach Stillstand bleibt die Fahrstraße bis zur manuellen Auflösung bestehen. Die freie Anfahrt bis fünf Meter vor N wird vom Lokführer in beiden Modi regulär reserviert und gefahren; sie endet vor dem Signal und berührt keine Weiche. Erst ab N erfolgt die gewählte Stellwerksbedienung.

`cargo.ts` definiert feste reproduzierbare Wagenaufträge. `weight` bleibt Leermasse in t; `load` ist reale Ladungsmasse in t. `CargoOrder` bindet eine unveränderliche Arbeit (Ort, Ladungsart, Solltonnen, Dauer) an eine persistente Wagen-ID. Originale gedeckte Wagen starten mit 8 t Stückgut zur Entladung, offene Wagen mit Schotter-Ladeauftrag; Besuchswagen sind leer und erhalten Schotter-/Holz-Ladeaufträge. `Vehicle.orderId`, Ladungsbezeichnung und Ziel werden aus dem Auftrag fortgeschrieben.

Arbeitsbeginn prüft jedes Belegungsstück des Wagens auf vollständigen Aufenthalt in der Ladezone des richtigen Anschlusses, Stillstand, freie Fahrstraße und keinen Lokdienst. Geeignete Wagen eines Verbands werden parallel gestartet. Alle Befehle, die betroffene Fahrzeuge bewegen oder ihre Verbandszuordnung verändern könnten, werden während der Arbeiten abgewiesen; fremde Kuppelversuche werden ebenfalls abgewehrt. Der feste Tick reduziert Restzeit und interpoliert Ladungsmasse. `accelerationLimit` verwendet die Summe aus Leer- und Ladungsmasse. Der Bremswert bleibt im bisherigen vereinfachten Modell konstant.

Die Save-Validierung prüft eine vollständige eindeutige Auftragszuordnung, Bauart/Ort/Material, unveränderte Sollwerte, Kapazität, Übereinstimmung von Masse und Fortschritt sowie den tatsächlichen Arbeitsplatz laufender Aufträge. Erledigte und abgeholte Zustände werden mit den G8.1-Referenzen abgeglichen. Gemeldete Abholzüge müssen ausschließlich erledigte Wagen enthalten. Automatischer Rangierplan, Wirtschaft und Stationskapazitäten bleiben spätere Schritte.

## Automatischer Streckendienst

`freight.ts` steuert einen explizit angeforderten Liefer-/Abholzyklus. `visitingFleet` definiert feste zusätzliche Fahrzeugidentitäten. Neue Wagen und G8.1 werden nur am äußeren Streckenrand eingesetzt und fahren danach vollständig über die regulären gerichteten Pfade. Das ursprüngliche Rangierinventar bleibt erhalten. Der Fahrer benutzt `applyCommand` mit interner Fahrerberechtigung; Weichensperren, Reservierungskonflikte und Signal-Haltanforderungen gelten unverändert. Spielerbefehle dürfen die automatische Lok und gemeldete Abholzüge nicht steuern, teilen oder ankuppeln.

`FreightTraffic.phase` führt durch Anforderung, Einfahrt, Abkuppeln/Räumen des Westkopfs, Umsetzen über Gleis 1, Warten, Abholung und Ausfahrt. Phasen, Wartegrund, zweisekündiger Versuchstakt und referenzierte Fahrzeug-/Verband-IDs werden gespeichert. Fehlgeschlagene Versuche verändern keine Sicherungsressourcen; erfolgreiche vorbereitende Weichenstellungen sind wie normale Stellwerksbedienung wirksam. Die vollständige Fahrstraße wird vor Bewegung atomar erworben und nach Stillstand durch den Fahrer aufgelöst. Bei Fremdbelegung des Abholgleises wird schon vor dem Heranfahren gewartet, damit die G8.1 keinen anderen Verband ankuppelt.

Fertigmeldungen verlangen einen unbespannten, stehenden Wagenzug ohne Fahrstraße vollständig auf einem Übergabegleis und mit 90 m Abstand zu beiden Enden. Die Fertigmeldung prüft zusätzlich, dass alle Wagenaufträge abgeschlossen sind; wirtschaftliche Abrechnung fehlt noch. Nach vollständiger Räumung der Streckengrenze bleiben die Fahrzeuge extern im Zustand erhalten. Ein gespeicherter Betriebszeittakt erzeugt nach Abschluss und Wendezeit den nächsten Umlauf mit neuen Wagen-IDs.

## Noch keine Domain-Implementierung

Signalblock, vollständiger Stellwerksverschluss, Wirtschaft und detaillierte Werkstattprozesse sind späteren Phasen vorbehalten. Fahrzeugdaten schaffen Anknüpfungspunkte; die aktuelle Fahrdynamik ersetzt noch keine detaillierte Dampf-, Bremsleitungs- oder Haftungssimulation. Fahrzeugdaten können ausdrücklich andere Einheiten wie Tonnen, kW und km/h verwenden; Bewegungsberechnung nutzt Meter und Sekunden.

## Umläufe, Grenzübertritt und Personenzüge (0.7)

`traffic.ts` bündelt den gemeinsamen Fahrerablauf. `offstage`-Verbände behalten Fahrzeuge und Pfade, werden aber aus Belegung und Rendering ausgeschlossen. Ein Übergang nach außerhalb verlangt Stillstand, keine Fahrstraße und vollständigen Aufenthalt in den letzten 220 m der Außenstrecke. Eintritt ist nur am äußeren Rand und bei freier Strecke zulässig. Besuchszüge werden konservativ nacheinander eingelassen, damit sich G8.1 und T11 nicht entgegenfahren.

`FreightTraffic` speichert Takt, nächsten Termin, Verfügbarkeit, Umlaufnummer und Historie. Wiederverwendet wird die Lok-ID; jeder Umlauf erhält sechs neue Wagen-IDs. Frühere Abholwagen bleiben in externen Verbänden gespeichert. Die G8.1 fährt nach dem Umsetzen physisch bis zur östlichen Grenze und wartet dort außerhalb. Eine neue Fahrt folgt erst nach abgeschlossener Abholung und mindestens 120 s Wendezeit. Keine aufgestauten Mehrfachfahrten.

`PassengerTraffic` steuert T11 plus drei Wagen durch Anfahrt, Einfahrt, 60-s-Bahnsteighalt und Abfahrt. Der vollständige Zug passt in den Bereich g1[220,400]. Die Richtung wechselt erst außerhalb; es gibt keinen Richtungswechsel mit geschobenem Personenzug im Bahnhof. Neue Signale V/B sichern die westliche Ein-/Ausfahrt. Manuell werden Fahrwege durch den Bediener festgelegt und gestartet; automatisch gelten dieselben Konfliktprüfungen. Save v7 prüft Fahrplan, Flotten, Archiv, externe Positionen, Signalwarteziele und rekonstruierte verbleibende Sicherungsressourcen. Bekannte v6-Stände werden ohne Positionssprung übernommen; bereits geräumte Ressourcen werden rekonstruiert freigegeben.

## Auftragsunabhängige Fahrstraßen (0.8)

`PreparedRoute` speichert Startsignal, Zielgleis, Haltepunkt, gerichteten Pfad und eine infrastrukturelle Reservierung. Der virtuelle Planungsursprung ist das Signal; er erzeugt kein Fahrzeug und keinen Verband. `allReservations` führt diese Ressourcen mit den normalen Fahrstraßen für Konflikte, Weichensperren, Kreuzungen, Signalbilder, Streckeneintritt und Darstellung zusammen. Signalhebel sind in der vorbereiteten Phase bedienbar.

Eine spätere Buchung darf die Vorbereitung übernehmen, wenn Betriebsart, Startsignal, Zielgleis und gerichtete Gleisfolge passen. Der tatsächliche Haltepunkt kann abweichen. Die gesamte konkrete Fahrt wird vor der Übernahme erneut auf Belegung und alle übrigen Reservierungen geprüft. Erst danach wird die Vorbereitung entfernt und ohne Lücke durch die Fahrzeugfahrstraße ersetzt. Eine abgewiesene Buchung bewahrt die Vorbereitung. Automatisches Stellen nimmt bei Fehlern alle Stelländerungen zurück.

Format v8 rekonstruiert vorbereitete Ressourcen aus den gespeicherten Signal-/Gleisangaben. Doppelte IDs, falsche Weichenlagen, veränderte Ressourcen und Konflikte werden abgewiesen. Bekannte v7-Stände erhalten eine leere Vorbereitungsliste; aktive Fahrzeugfahrten bleiben unverändert.

## Laufende Fahraufträge (0.9)

`driveTo` speichert ein dauerhaftes `Consist.journey`. `journeys.ts` prüft den nächsten zulässigen Abschnitt und bucht ihn über den regulären Bewegungsbefehl. In beiden Modi erfolgt Fahrtbeginn ohne zusätzlichen Bedienbefehl. Automatik stellt vor der Buchung benötigte Weichen, manuell bleiben die Hebel Aufgabe des Spielers. Bei fehlender manueller Durchfahrt endet eine Annäherung vor dem nächsten zuständigen Signal.

Ein Signalhalt behält das ursprüngliche Ziel. Nach Freigabe wird der Fahrweg neu berechnet und vollständig auf Belegung und Reservierungen geprüft. Vorbereitete Infrastruktur wird über die bestehende atomare Übernahme eingebunden. Bei Ablehnung bleiben Auftrag und Vorbereitung erhalten; wiederholte identische Wartegründe fluten das Protokoll nicht. Am Ziel und Kuppelhalt werden Auftrag und Fahrzeugfahrstraße beendet. Ein manueller Abbruch ersetzt das Ziel durch den Betriebsbremsweg, schützt ihn bis zum Stillstand und nimmt danach die ursprüngliche Fahrt nicht wieder auf.

G8.1 und T11 verwenden denselben laufenden Auftrag für ihre Fahrtabschnitte. Takte und Bahnsteigaufenthalt bleiben eigenständige Fahrerzustände. Die alten `planMove`-/`setRoute`-/`startRoute`-Commands bleiben für historische Stände und gezielte Kernprüfungen verfügbar; neue Kartenaufträge nutzen `driveTo`. Format v9 validiert laufende Ziele und übernimmt vorgemerkte/aktive v8-Fahrten ohne Positionssprung.

## Ausfahrsignalstandorte (0.10)

P1/Q1 stehen auf g1 beidseits des Bahnsteigbereichs vor W04/W01. Die Gruppensignale P/Q stehen auf cd2/ab vor der Zusammenführung mit dem Hauptgleis. Ihre Lage verwendet die geometrischen Freimeldegrenzen plus drei Meter Abstand; die bestehende Topologie ordnet die Signale damit eindeutig der passenden Gleisgruppe zu. Hauptgleisfahrten durchfahren keine Gruppenhauptsignale mehr.

Für v10 werden v1–v9 zunächst gegen das jeweilige unveränderte bisherige Netzprofil geprüft. Erst danach wird das Signalprofil auf die neuen Standorte umgestellt. Fahrzeugpfade und Positionen bleiben gleich, Sicherungsressourcen werden rekonstruiert und der neue Zustand nochmals vollständig validiert. Eine alte Vorbereitung mit P als Ursprung wird aufgelöst, weil ihr Beginn und Sicherungsbereich verschoben wurden. Alte P-Warteziele bleiben als laufender Auftrag erhalten; eine bereits begonnene Annäherung endet weiterhin mit regulärer Bremsung.

## Erkennung aus Weichenlagen (0.11)

`detected-routes.ts` folgt ab jedem Signal ausschließlich den aktuell erlaubten Übergängen bis zum nächsten Bahnhofsgleis oder Strecken-/Anschlussziel. Keine Weiche wird während der Erkennung gestellt. Die UI zeigt diese Wege unmittelbar an. `lockDetectedRoute` nimmt nur die Signal-ID entgegen, berechnet den aktuellen Weg erneut und verriegelt ihn nach der gemeinsamen Konfliktprüfung. Das Startsignal wird dabei auf Halt gesetzt. Manuelle Freigabe verlangt eine vorbereitete oder festgelegte Fahrstraße; UI und Simulation verwenden dieselbe Prüfung.

Laufende manuelle Fahraufträge betrachten auch ein noch nicht durch eine passende Vorbereitung gesichertes Signal als Halt. Nach Verriegelung und Freigabe wird die konkrete Fahrt erneut geprüft. Bei längeren Zielen kann eine Vorbereitung als gemeinsamer gerichteter Präfix übernommen werden; vor einem weiteren, nicht von dieser Vorbereitung gedeckten Signal wird erneut gehalten. Die tatsächlichen reservierten Abschnitte reichen nur bis zum nächsten zulässigen Halt. Das Datenformat bleibt v10.

Die Freigabegrundlage einer vorbereiteten Zugfahrstraße umfasst auch gleichgerichtete Gleissperrsignale unmittelbar vor ihrem Hauptsignal (höchstens 5 m auf derselben Kante). Diese Beziehung wird aus dem Netz abgeleitet und erweitert weder Spielstandformat noch reservierte Abschnitte. Sie gilt für Hebelbedienung, Signalbild und die spätere Fahrtübernahme; ohne Vorbereitung entsteht daraus keine Freigabe.

`preparedMatches` erlaubt eine eng begrenzte Übernahme von Zugvorbereitungen durch Rangierfahrten: Das zur Quelle gehörende vorgelagerte Gleissperrsignal muss in der tatsächlichen Rangierreservierung liegen, und die gerichteten Wege müssen zusammenpassen. Die Buchung erzeugt ausschließlich Rangiersignalerlaubnisse und prüft den vollständigen tatsächlichen Fahrweg erneut. Eine Zugfahrt kann keine Rangier-Vorbereitung übernehmen.

Die Kippschalter der Kartenansicht sind reiner React-Zustand. Der Renderer verwendet getrennte Gleisnamen- und Signalebenen sowie abschaltbare Reservierungs-Markierungen; weder Commands noch der Spielstand werden beim Umschalten verändert.
