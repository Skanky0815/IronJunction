# Implementierter Stand

Nachkorrektur 0.15.1: Radaufstand in den freigegebenen Bildern gemessen und die Grafiken von T3, G8.1, T11, G10 und Abteilwagen je nach Bild um etwa 0,39–0,75 m zur oberen Bildseite versetzt. Der nahe Radaufstand liegt dadurch rechnerisch auf der Schiene bei +0,7175 m. O-Wagen unverändert. Auswahlflächen und Laternen folgen dem Bildversatz; Gleispositionen und Kupplungsgeometrie bleiben unverändert. Auch diese Korrektur ohne lokale Tests.

Version 0.15: Gebäudebilder auf metrische Größen verkleinert (Stellwerk 12 m, Werkhallen 22–42 m Bildbreite). Bei westlicher Ausrichtung werden Fahrzeugbilder horizontal gespiegelt und entlang der Gleisachse ausgerichtet; Auswahlflächen verwenden dieselbe Transformation. Loklaternen zeigen bei Zugfahrt zwei Lichter am fahrtrichtungsseitigen Lokende, beim Rangieren je ein Licht an beiden Lokenden auf der rechten Seite der Fahrtrichtung. Die Betriebsart stammt aus dem Verband; die Laternen bleiben bei Halt eingeschaltet. Maximaler Kartenzoom von 10 auf 32 erhöht. Für diese Nacharbeiten werden auf ausdrücklichen Wunsch keine lokalen Tests ausgeführt; die Veröffentlichung nutzt die vorhandene GitHub-Prüfung.

Freigegebenes Grafikset eingebaut (1. Dezember): **A03/A13, B04/B12, C02/C11, D02/D11, E03/E12, F03/F12, G04/G12, H02/H11 sowie I03/J03/K03**. Acht Fahrzeugfamilien erhalten Kartenbilder und Seitenporträts, vier Stellwerke und die vorhandenen Werkhallen die ausgewählten Gebäudebilder. Die Abnahmeseite unter `outputs/asset-review/index.html` bleibt mit 55 festen Kennungen und der finalen Auswahl verfügbar. D03 wurde durch D02 ersetzt. `integration.json` hält Bildzuordnung und Messpunkte fest.

Die Kalibrierung verwendet Pufferflächen und die tatsächliche Kupplungsmittellinie; sichtbare Dachflächen sind einschließlich Höhenversatz anklickbar. Kupplungslinien folgen der Gleispose. Der offene Wagen erhält im abgegrenzten Bodenbereich die reale Ladung aus dem Snapshot. Neuer Personenzug: ein grüner Wagen II, ein brauner III und ein grauer IV gleicher äußerer Grundbauform; bereits gespeicherte Wagenklassen bleiben erhalten. Fahrzeug-IDs, Längen, Fahrwege und Spielstandschema wurden nicht geändert. Fehlende Texturen verwenden den prozeduralen Ersatz. Die rein dekorative Flusskurve verläuft jetzt nördlich der Sägewerkshallen; Gleise, Ladezonen und Gebäudestandorte bleiben erhalten.

Prüfstand für den Grafik-Einbau: Formatierung, Typecheck, Lint und Produktionsbau erfolgreich; **136 Kern-/Integrationstests und 27 Browserprüfungen bestanden**. Alle 19 Laufzeit-PNGs sind bytegleich mit den freigegebenen Kennungen.

Alternative Ansicht: `outputs/top-down-study-2026-12-01/` enthält einen visuellen Draufsichttest des Fabrikanschlusses mit Lok, zwei Wagen, Weiche und Gleisbogen. Er dient der Wahl der Darstellungsweise und ändert den Spielrenderer nicht.

Konstruierter Grafiktest: `outputs/vehicle-set-C-constructed/` enthält das metrisch aufgebaute Set in Perspektive C, einen ebenen O-Wagen-Boden, gemeinsame Radsätze, Puffer-/Kuppelpunkte, drei Ladungsvarianten, G10 mit offener Tür/Kisten sowie eine gemeinsame Gleis-Passprobe. Die T3 ist ausdrücklich als Testmodell mit noch offener Vorbildform gekennzeichnet. Die PNGs, Ankerdaten und Konstruktionsquellen liegen separat; die laufende Spielgrafik wurde nicht umgestellt.

Grafikentscheidung: Perspektive C wurde für detaillierte T3-/A2-Studien gewählt. Die neue A2-Variante besitzt ein Bremserhaus; ein passender leerer offener Holzwandwagen ergänzt das Set. Die PNGs und Prompts liegen separat unter `outputs/vehicle-art-study-2026-11-30/perspective-C-detailed/`; ein Einbau in den Renderer ist nicht Teil dieses Tests.

Separater Grafiktest vom 30. November: Unter `outputs/vehicle-art-study-2026-11-30/` liegen drei Fahrzeug-Stilentwürfe und fünf vereinfachte Kamera-Beispiele für einen offenen Wagen. Quellen und Prompts sind beigefügt. Die Bilder dienen der Gestaltungsentscheidung und werden vom Spielrenderer nicht geladen.

Stand: 1. Dezember 2026 · Version 0.15.2

Falkenried besitzt eine gerade Durchfahrt mit Bahnsteig und Wasserkran, drei parallele Übergabegleise mit beidseitiger Gleisharfe, neun Weichen, vier örtliche Hebelstellwerke, zwei getrennte Industrieanschlüsse und eine Lokstation für Wasser, Kohle und Reparatur. T3 und sechs Güterwagen stehen anfangs bereit. Die frühere Werkskreuzung bleibt entfernt.

## Vereinfachung: Fahrweg erkennen

Die Fahrstraßenbox besitzt keine Auswahlfelder mehr. Aus den aktuellen Weichenlagen werden durchgehende Wege je Signal erkannt und direkt als **Signal → Gleis** angezeigt. Ein Sperrknopf verriegelt den gerade eingestellten Weg nach erneuter autoritativer Prüfung. Dabei wird keine Weiche umgestellt. Erst danach lässt sich das zugehörige Signal freigeben. Das Startsignal bleibt nach dem Sperren zunächst auf Halt. Im manuellen Modus warten Fahraufträge bis zur verriegelten Fahrstraße und Signalfreigabe. Die Automatik bleibt verfügbar. Spielstandformat v10 bleibt unverändert.

Die Stellwerksbedienung liegt als horizontale Leiste unter der Karte: Weichenhebel und Signalhebel stehen nebeneinander, rechts davon kompakte Fahrstraßenschalter wie N – Gl1. Die örtlichen Hebelbänke werden über Fw/Fo/Ai/Bw gewechselt. Bei wenig Platz ist die Leiste seitlich scrollbar. Die Leiste und die automatische Fahrwegerkennung sind im Browser geprüft.

Bei einer Vorbereitung ab A gehört das unmittelbar vorgelagerte Gleissperrsignal SpW zur Freigabe. A – Gl2 sperren macht beide Hebel bedienbar; beide bleiben zunächst auf Halt und können einzeln freigegeben werden. Unbeteiligte Signale bleiben gesperrt. Beim Auflösen entfällt auch die Freigabegrundlage von SpW.

## Kamera und mechanische Verbindungen

Öffnen, Wechseln und Schließen der Stellwerkleiste erhalten Zoom und Kartenposition. Einpassen erfolgt ausschließlich über die Kartenwerkzeuge. Schematische Doppeldrahtzüge verbinden die vier Stellwerke mit ihren zugeordneten Weichen und Signalen; Umlenkrollen und Stützen sind sichtbar. Hover oder Tastaturfokus auf einem Hebel hebt den Seilweg und die zugehörige Weichenlaterne beziehungsweise das Signal hervor, auch bei gesperrten Hebeln per Hover. Die Darstellung verändert keine Sicherungsressourcen.

## Kartenansicht und Rangierfreigabe

Die linke Seitenleiste öffnet das Popup **Ansicht & Stellwerk**. Es enthält Stellwerksmodus und Kippschalter für Fahrstraßen-Hover, Signal-/Weichen-Hover und Gleisnamen. Eine Fahrstraße wird ausschließlich beim Überfahren ihres Schalters markiert. Signal, Weichenlaterne und Seilzug werden ausschließlich beim Hover über einen Hebel des ausgewählten Stellwerks hervorgehoben. Die Anzeigeschalter verändern keine Verriegelung.

Eine T3 mit gespeichertem Ziel übernimmt nach Freigabe von SpW auch eine passende Vorbereitung ab A. Die tatsächliche Reservierung wird dabei als Rangierfahrt mit ausschließlich Gleissperrsignal-Erlaubnissen neu geprüft und atomar gebucht; A bleibt Hp 0. Die umgekehrte Übernahme einer Rangierfahrstraße durch eine Zugfahrt bleibt verboten. Eine Zugfahrt benötigt weiterhin A-Freigabe.

## Dauerhafter Fahrstraßenkatalog

Jedes Stellwerk zeigt alle topologisch möglichen Verbindungen bis zum jeweils nächsten Zielgleis, unabhängig von Weichenlage, Belegung oder Fahrauftrag. Die Schalter bleiben beim Umstellen, Sperren und Auflösen bestehen. Aktuell nicht eingestellte Verbindungen zeigen WEICHEN und die benötigten Plus-/Minuslagen im Tooltip. Nur die erkannte Verbindung lässt sich sperren; der Worker prüft Fahrweg, erwartetes Ziel und Konflikte erneut. Veraltete Klicks werden ohne Stelländerung abgewiesen. Die horizontale Leiste bleibt seitlich scrollbar.

Das Modell trennt Stellwerkszuordnung, möglichen Fahrweg, eingestellte Weichenlage, Verriegelung und tatsächliche Signalfreigabe. Die bestehenden beliebig langen Zuordnungslisten für Signale/Weichen werden beibehalten; eine allgemeine Neuentwicklung der Sicherungstechnik ist dafür nicht nötig. Vollständiger Flankenschutz und Vorsignal-Abhängigkeiten bleiben offen.

## Einheitliche Stellwerke und kompakte Bedienung

Fw, Fo, Ai und Bw verwenden eine gemeinsame Konfiguration aus Stellwerkszuordnung, Signalstellen und beliebig vielen Weichen und Signalen. A/SpW und F/SpO sind ausdrücklich verknüpfte Haupt-/Rangiersignalstellen; die räumliche Näherungsregel entfällt. Unabhängige Haupt- und Rangiersignale bleiben eigenständige Signalstellen. Vorbereitungen, Fahrzeugbuchungen und Signalfreigaben werden weiterhin getrennt geprüft.

Alle Fahrstraßenschalter stehen dauerhaft in zwei Reihen. Zusätzliche Gruppenüberschriften sowie die unteren Frei-Anzeigen entfallen; den Platz nutzen größere Hebel und Tasten. Zeit, Pause/Tempo und Log stehen oben rechts neben Handbuch statt in einer unteren Statusleiste. Erforderliche Weichenlagen sind per Tooltip zugänglich. Frei stehende Weichen- und Signalnamen auf der Karte entfallen. Fw/Fo/Ai/Bw stehen in normaler, fester Bildschirmschrift auf weißen, am Gebäude verankerten Schildern. Auch Gleisnamen verwenden feste, normale Bildschirmschrift und erhalten beim Herauszoomen Mindestabstände zwischen den Zeilen. Die Schrift bleibt beim Zoomen lesbar; Kameraposition und Zoom bleiben beim Bedienen erhalten.

## Korrektur: Ausfahrsignale

P1/Q1 sichern die Ausfahrt des Bahnsteiggleises nach Osten/Westen. Die Gruppensignale P/Q stehen auf den gemeinsamen Harfengleisen cd2/ab vor W04/W01, außerhalb der jeweiligen geometrischen Weichenbereiche. Damit gelten sie ausschließlich für die Übergabegruppe. Signalhalt und Freigabe funktionieren in beiden Richtungen; Hauptgleisfahrten erhalten keine Gruppensignalerlaubnis. Rangierfahrten bleiben von Hauptsignalen unabhängig.

Format v10 rekonstruiert die Sicherungsressourcen bekannter v9-Stände mit unveränderten Fahrzeugpositionen. Alte Vorbereitungen ab dem versetzten P werden mit Meldung aufgehoben; laufende Ziele bleiben erhalten. Signalstandorte, Signalhalt, Freigabe und Migration sind geprüft.

## Neu: Laufender Fahrauftrag

Zielwahl genügt: Die Lok fährt selbstständig auf einem frei reservierten Fahrweg. Bei Halt wartet sie fünf Meter vor dem zuständigen Signal und merkt ihr ursprüngliches Ziel. Nach Freigabe übernimmt sie eine passende Vorbereitung ohne erneutes Festlegen oder Starten und prüft den gesamten tatsächlichen Fahrweg erneut. Bei falschen manuellen Weichen wartet sie vor dem nächsten Signal auf den passenden Fahrweg. Das gilt auch für G8.1 und T11.

Am Ziel oder Kuppelhalt endet der Auftrag und seine Fahrzeugfahrstraße wird automatisch freigegeben. „Anhalten“ bricht die Fahrt mit endlichem Bremsweg ab; ein wartender Auftrag kann ausdrücklich abgebrochen werden. Ein abgebrochener Auftrag fährt nach späterer Signalfreigabe nicht wieder los. Ohne Ziel fährt kein Fahrzeug.

Spielstand v9 speichert diese Aufträge; v8-Ziele und vorbereitete Fahrzeugfahrten werden ohne Positionssprung übernommen. 106 Kern-/Integrationstests und 16 Browserprüfungen sind erfolgreich.

## Neu: Fahrstraße ohne Auftrag

Die Box **Fahrstraße sperren** ist in jedem Stellwerk dauerhaft sichtbar. Der Fahrweg wird aus der Weichenlage je Signal ohne Lokauftrag erkannt. Die Beschreibung zeigt **Signal → Gleis**. Vorbereitungen verriegeln echte Gleisabschnitte und Weichen, respektieren Belegung und Gegenfahrten und werden auf der Karte dargestellt. Signalhebel bleiben bedienbar; ohne Auftrag startet kein Fahrzeug. Eine passende Betriebsart und gerichtete Gleisfolge erlauben einer späteren Fahrt die atomare Übernahme nach erneuter vollständiger Konfliktprüfung; Rangierfahrten dürfen eine Vorbereitung ab A über das zugehörige SpW als Rangierreservierung übernehmen. Abgewiesene Fahrten behalten die Vorbereitung. Auflösen ist ausdrücklich möglich.

Spielstand v8 speichert diese Vorbereitungen. V7 wird ohne Positionsänderungen und mit leerer Vorbereitungsliste übernommen. Die auftragsunabhängige Vorbereitung, Speicherung und Übernahme sind auch im Browser geprüft.

## Neu: Signalhalt und Freigabe

Die T3 fährt bei vorhandenem Ziel bis fünf Meter vor das nächste zuständige Halt zeigende Signal. Das ursprüngliche Ziel bleibt gespeichert. Für Rangierfahrten gelten gerichtete Gleissperrsignale; Hauptsignale bleiben Hp 0. Zugfahrten beachten zusätzlich Hauptsignale und benötigen freie Fahrwege. Automatische Weiterfahrt prüft nach Signalfreigabe erneut Fahrweg, Weichen und Belegung. In beiden Stellwerksmodi erfolgt die Weiterfahrt nach erneuter Fahrwegprüfung selbstständig.

Manuelle Bedienfolge: **Ziel wählen → Weichen/Fahrstraße vorbereiten → Signal freigeben**. Danach fährt der Lokführer selbstständig. Signalhebel sind in der vorbereiteten Phase bedienbar und während der autorisierten Durchfahrt gesperrt. Bei Halt wird höchstens bis zum zuständigen Signal vorgezogen.

Rot-weiße Grenzzeichen stehen zwischen den sich trennenden Gleisen. Weichensperren fallen erst hinter der letzten Fahrzeugkante und dem geometrischen Freimeldebereich. Nach Räumung aller Weichen und Kreuzungen darf die Fahrstraße bereits während der Fahrt aufgelöst werden. Der verbleibende Korridor und seine Signalerlaubnisse bleiben trotzdem bis zum Halt gesichert. Tatsächliche Fahrzeugbelegung schützt Weichen unabhängig von Fahrstraßen.

## Wiederkehrende Übergaben und Personenverkehr

Unter **Übergabe → Güterübergabe** fordert der Spieler die G8.1 erstmals an. Sie bringt sechs neue Wagenaufträge auf Übergabe III, setzt über Gleis 1 um und wartet außerhalb der östlichen Strecke. Die T3 verteilt die Wagen, erledigt Ladearbeiten und meldet den unbespannten fertigen Abholzug. Nach gesicherter Abholung und Abfahrt beginnt der nächste Umlauf, sobald Takt und mindestens 120 s Wendezeit abgelaufen sind. Takt und Aussetzen sind bedienbar. Bei ausstehender Fertigmeldung warten weitere Lieferungen. Abholzüge einschließlich Lok sind auf 200 m begrenzt.

Neue Umläufe erhalten neue Wagen-IDs; die Lok-ID bleibt gleich. Alte Wagen und erledigte Aufträge bleiben archiviert. Außerhalb befindliche Fahrzeuge blockieren keine Gleise und werden nicht auf der Karte dargestellt. Eintritt und Austritt finden ausschließlich an den äußeren Streckengrenzen statt; die tatsächliche Ausfahrt muss zuvor vollständig abgeschlossen sein.

Unter **Übergabe → Personenverkehr** lässt sich eine T11 mit drei stilisierten preußischen Abteilwagen einsetzen. Sie fährt zunächst bis zum Einfahrsignal N, dann zum Bahnsteig. Nach 60 Betriebssekunden Aufenthalt geht es weiter nach Westhafen. Die nächste Fahrt kommt aus der Gegenrichtung, hält erneut und fährt nach Lindenau. Neue Signale V/B sichern die westliche Strecke. Takt, Termine, Halte und Fahrten sind sichtbar und speicherbar.

G8.1 und T11 warten außerhalb aufeinander, um Gegenfahrblockaden auf den gemeinsamen Strecken zu verhindern. Die T3 kann räumlich getrennt weiterarbeiten. Beide Streckendienste verwenden dieselben Commands und Reservierungsprüfungen wie Spielerfahrten. Manuell bedient der Spieler Weichen und Signale; automatisch stellt das Stellwerk zusätzlich die benötigten Weichen. Der Lokführer fährt in beiden Modi nach Freigabe selbstständig. Der globale Modus ist persistent und nur bei aufgelösten Fahrstraßen wechselbar. Verspätete Fahrten werden nicht gesammelt nachgeholt. Sämtliche Fristen verwenden Betriebszeit; keine Offline-Simulation.

## Wagenarbeit, Geometrie und Lokdienst

Offene Wagen holen 15 t Schotter (90 s), anfängliche gedeckte Wagen entladen 8 t Stückgut (60 s), gelieferte gedeckte Wagen holen 12 t Holz (120 s). Geeignete Wagen müssen vollständig in den letzten 120 m des richtigen Anschlusses stehen, mindestens 2 m vor dem Prellbock. Stillstand und aufgelöste Fahrstraße erlauben Arbeitsbeginn. Passende Wagen werden parallel bedient; die T3 darf angekuppelt bleiben. Ladungsmasse verändert die Beschleunigung. Die G8.1 übernimmt ausschließlich erledigte Aufträge.

W01/W02/W08 verteilen westlich auf die Übergabegleise, W04/W03/W09 östlich. W07 führt zum Lokschuppen. Tangentiale Weichenbögen, Zungen, Herzstücke und Radlenker sind im Detailzoom sichtbar. Plus/Minus folgt auf beiden Weichenhänden dem geraden/abzweigenden Strang. Weichenlaternen sowie animierte Formhaupt- und Gleissperrsignale folgen dem autorisierten Fahrweg.

Lokdienste verlangen Stillstand und aufgelöste Fahrstraße. Kohle (30 s) und Reparatur (120 s) erfordern die einzelne T3 im Schuppen; Wasser (45 s) ist dort und am Bahnsteigkran mit Wagen möglich. Die Lokmitte muss am Bahnsteig auf g1 bei 300 ± 6 m stehen. Dienste sperren Bewegung, Kuppeln und Richtungswechsel. Pause hält die Restzeiten an.

## Persistenz

Format v13 enthält Fahrpläne, Besuchshistorie, externe Verbände, Signalwarteziele und verbleibende Sicherungsressourcen zusätzlich zu Wagenaufträgen, Ladungsmassen, Stellwerksmodus, Fahrzeugzuständen und Lokdiensten. Bekannte v1–v12-Stände werden über unveränderte historische Netzprofile migriert. V1/v2 werden auf die neue Geometrie abgebildet und angehalten. V3/v4-Fahrten erhalten rekonstruierte Ressourcen. V5 erhält Wagenaufträge und passenden Stellwerksmodus. V6-Fahrten werden ohne Positionssprung übernommen; bereits geräumte Ressourcen werden freigegeben. Stände auf der entfernten Werksverbindung und sonst nicht sicher abbildbare Daten werden ohne Überschreiben des Originals abgewiesen. Aktive v10-Zustände bleiben deterministisch fortsetzbar.

## Verifikation

- TypeScript, ESLint, Formatierung und Produktionsbuild erfolgreich.
- **Stellwerkssystem: 119 Kern-/Integrationstests in sechzehn Dateien und 23 Browserprüfungen erfolgreich.**
- Visuell geprüft: T11 mit drei Wagen sowie Personenverkehrs- und Taktbedienung. Der Entwicklungsserver läuft weiter unter http://127.0.0.1:5173/.
- Neue Kernprüfungen: erster zuständiger Signalhalt, Freigabe nach Festlegung, gespeichertes Warteziel und Weiterfahrt, frühzeitige Auflösung mit geschütztem Restfahrweg, v6-Migration, zwei G8.1-Umläufe mit neuen Aufträgen, T11 in beiden Richtungen, Bahnsteigaufenthalt und konfliktfreier gemeinsamer Streckendienst.

## Veröffentlichung

Das öffentliche Repository liegt unter https://github.com/Skanky0815/IronJunction. GitHub Pages veröffentlicht geprüfte Pushes auf `main` unter https://skanky0815.github.io/IronJunction/. Der Workflow prüft Typen, Lint, Formatierung, Simulation und Browserbedienung und baut mit dem Repository-Unterpfad. Grafikstudien und temporäre Arbeitsdateien bleiben lokal.

## Bewusste Grenzen

Kein Gleiseditor, keine DKW/EKW, Klothoiden oder Überhöhung. Keine vollständigen Signalblöcke, durchgängigen Vorsignalketten, Flankenschutz oder mechanischen Verschlussregister. Historische Fahrzeuge und Signale sind stilisiert. Dampfkreislauf, Haftung, Bremsleitungsverzögerung, Wirtschaft und automatische Rangierplanung bleiben vereinfacht oder offen. Archivierte Fahrzeuge bleiben im Spielstand; es gibt noch keine Archivbereinigung.

## Einfahrt Ost und Vorsignal (0.12)

Ai bedient N, W05/W06, Vn und die Industrie-Sperrsignale SpS/SpM. Fo bedient F vor W04 und die Bahnhofsgleise. Vn steht 250 m vor N und folgt dessen Fahrtbild automatisch: aufrechte gelbe Scheibe bei Halt erwarten, waagerecht weggeklappte Scheibe bei Fahrt erwarten. Das zweibegriffige Formvorsignal besitzt keinen Hebel, keine eigene Fahrstraße und löst keinen Signalhalt aus. Spielstände bis v11 werden nach v12 übernommen; Fahrzeugpositionen und aktive Fahrten bleiben erhalten. Frühere durchgehende N-Vorbereitungen enden jetzt vor F.

## Getrennte östliche Einfahrten (0.13)

Ai ist wieder vorhanden. N besitzt einen Flügel und zeigt Hp 0 / Hp 1. Die Vorbereitung **N – F** sichert nur den Weg über W06 und W05 bis fünf Meter vor F. W04 und die Gleisharfe bleiben bei Fo unabhängig bedienbar. Das vorhandene zweiflügelige F steht vor W04 und gibt die innere Einfahrt mit Hp 1 / Hp 2 frei; SpO bleibt seine Rangierfreigabe. Die Lok hält bei fehlender Fo-Freigabe vor F und behält ihr Ziel. Ai kann den Zulauf freigeben, bevor die Bahnhofsweichen gestellt sind. Vn folgt weiter automatisch N, ohne Hebel.

## Industrie-Einfahrt SpI und Betriebsarten (0.14)

Das Gleissperrsignal **SpI** steht auf der östlichen Zufahrt vor dem Weichenbereich W05, Fahrtrichtung Industrie. Ai bedient Hebel und Fahrstraßen nach Sägewerk, Schotterwerk oder Osten. Rangierfahrten warten davor und fahren nach gesperrtem Fahrweg und Signalfreigabe mit gespeichertem Ziel weiter; Hauptsignale bleiben Hp 0. Auch Zugfahrten beachten SpI innerhalb ihrer gesicherten Zugfahrstraße.

G8.1 mit Übergabewagen und T11 mit Personenwagen fahren ihre Ein- und Ausfahrten als Zugfahrten, einschließlich der Reservierung des gesamten Verbands. Umsetzen und Heranfahren zum Kuppeln bleiben Rangierfahrten. Ein abgewiesener Betriebsartwechsel beendet den Dispositionsversuch, bevor eine Fahrt in der falschen Betriebsart gestartet werden kann. Spielstand v13 übernimmt bekannte v12-Stände mit unveränderten Fahrzeugpositionen und ergänzt SpI in laufenden Sicherungsressourcen. Neue Signalhalte behalten das vorgemerkte Ziel.

0.15.2: Sichtbare Puffer gekuppelter Fahrzeuge schließen den bisherigen Meter Kupplungsspielraum. Nur verbundene Enden erhalten je 0,5 m zusätzliche Bildreichweite in Längsrichtung; offene Verbandenden bleiben unverändert. Senkrechter Maßstab und Radlage bleiben erhalten, Auswahlflächen, Ladung und Laternen folgen der Bildanpassung. Die tatsächlichen Fahrzeugpositionen, Sicherungsabstände und das Speicherformat bleiben unverändert. Keine lokalen Tests.

Baumgrafiken und Wagenausrichtung (0.15.3): Eiche, Linde und Fichte ersetzen die Kreis-Platzhalter in den bisherigen Waldgebieten. Deterministische Verteilung, Kronendurchmesser ca. 4–11 m, feste Beleuchtung; Gleise, Zufahrt und Werkhallen bleiben frei. Fehlende Texturen verwenden den bisherigen Ersatz. Neue Güter- und Personenwagen erhalten aus Fahrzeug-ID und gespeichertem Seed eine reproduzierbare Endausrichtung. Streckeneinfahrten setzen Wagen nicht mehr auf eine einheitliche Ausrichtung zurück. Bestehende gespeicherte Ausrichtungen bleiben erhalten. Ergänzte Prüfungen decken Seed, Identitäten, Positionen, Belegung, Speichern und Streckeneinfahrt ab; auf ausdrücklichen Wunsch keine lokalen Tests ausgeführt.

Waldgrafik 0.15.4: Die schrägen Varianten von Eiche, Linde und Fichte sind über den gemessenen Stammfuß verankert und nach Tiefe sortiert. Sechsmal so viele Platzierungskandidaten wie bisher (3000 statt 500, Obergrenze 1200 Bildbäume); Größenvariation, feste Lichtseite und Sperrbereiche bleiben erhalten. Die statische Vegetation verwendet eine eigene Pixi-Rendergruppe und drei geteilte Texturen. Kamerabewegungen blenden vollständig außerhalb liegende Bäume aus; keine Neuerzeugung pro Simulationstakt und keine große zusätzliche Wald-Zwischentextur. Keine lokalen Tests oder Bildratenmessung auf ausdrücklichen Wunsch.
