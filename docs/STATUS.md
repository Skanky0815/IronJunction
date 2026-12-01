# Implementierter Stand

Dokumentation (#19): README auf eine kompakte technische Übersicht mit Voraussetzungen, Installation, Start, Build, Tests, Projektstruktur und Badges (Pages-Workflow, Release, Technik) reduziert. Die Spiel- und Bedienungserklärungen stehen jetzt gegliedert in [docs/SPIELANLEITUNG.md](SPIELANLEITUNG.md); veraltete Hinweise zu Spielstandmigrationen entfallen.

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

Die linke Seitenleiste öffnet das Popup **Ansicht & Stellwerk**. Es enthält Stellwerksmodus und Kippschalter für Fahrstraßen-Hover, Signal-/Weichen-Hover, Gleisnamen und Blockabschnitte. Eine Fahrstraße wird ausschließlich beim Überfahren ihres Schalters markiert. Signal, Weichenlaterne und Seilzug werden ausschließlich beim Hover über einen Hebel des ausgewählten Stellwerks hervorgehoben. Die Anzeigeschalter verändern keine Verriegelung.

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

Format v22 enthält Streckenblöcke mit Erlaubnis und Rückblock, Gleismarker (Halttafeln, Rangierhalttafeln, Prellböcke), befahrene Fahrstraßen des manuellen Stellwerks und Fahrpläne, Besuchshistorie, externe Verbände, Signalwarteziele und verbleibende Sicherungsressourcen zusätzlich zu Wagenaufträgen, Ladungsmassen, Stellwerksmodus, Fahrzeugzuständen und Lokdiensten. Bekannte v1–v13-Stände werden über unveränderte historische Netzprofile migriert. V1/v2 werden auf die neue Geometrie abgebildet und angehalten. V3/v4-Fahrten erhalten rekonstruierte Ressourcen. V5 erhält Wagenaufträge und passenden Stellwerksmodus. V6-Fahrten werden ohne Positionssprung übernommen; bereits geräumte Ressourcen werden freigegeben. Stände auf der entfernten Werksverbindung und sonst nicht sicher abbildbare Daten werden ohne Überschreiben des Originals abgewiesen. Aktive v10-Zustände bleiben deterministisch fortsetzbar.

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

## Auswahlrahmen und Signalstelle F/SpO

Im Popup **Ansicht & Stellwerk** schaltet **Auswahlrahmen anzeigen** die Rahmen an ausgewählten Stellwerken, Lokomotiven und Wagen ein oder aus. Die Auswahl, Hebel-Hervorhebungen, Fahrstraßen und Kamera bleiben davon unabhängig. Die Option wirkt auch bei pausierter Simulation.

In Einfahrtrichtung steht SpO jetzt vor F. Beide bilden eine kombinierte Signalstelle: Zugfahrten erhalten ihre Freigabe ausschließlich über F; ein nicht separat freigegebenes SpO verursacht keinen weiteren Zughalt. Das sichtbare Fahrtbild von SpO folgt dabei der gesicherten Hauptsignalfreigabe. Für Rangierfahrten ist weiterhin allein die Rangierfreigabe von SpO maßgebend, während F Hp 0 zeigt. Unabhängige Gleissperrsignale wie SpI bleiben auch für Zugfahrten wirksam. Spielstände v13 werden nach v14 übernommen, laufende Reservierungen neu zugeordnet und alte Zugwarteziele vor SpO auf F übertragen.

0.15.2: Sichtbare Puffer gekuppelter Fahrzeuge schließen den bisherigen Meter Kupplungsspielraum. Nur verbundene Enden erhalten je 0,5 m zusätzliche Bildreichweite in Längsrichtung; offene Verbandenden bleiben unverändert. Senkrechter Maßstab und Radlage bleiben erhalten, Auswahlflächen, Ladung und Laternen folgen der Bildanpassung. Die tatsächlichen Fahrzeugpositionen, Sicherungsabstände und das Speicherformat bleiben unverändert. Keine lokalen Tests.

Alte Rangierhalte am versetzten SpO behalten ihr Ziel. Ein bereits begonnener Bremsanlauf endet ohne Positionssprung am bisherigen Haltepunkt; die neue Signalstelle innerhalb dieses schon reservierten Bremswegs erhält dafür die bestehende Fahrterlaubnis. Anschließend wird das gespeicherte Ziel mit der neuen Signallage erneut geprüft.

## Gerade Ladegleise und Anlagenanordnung

Sägewerk und Schotterwerk erhalten hinter ihren bestehenden Zufahrtsbögen jeweils 150 m gerades Ladegleis. Die vollständige Ladezone liegt damit auf der Geraden neben der Werkhalle. Die kleineren Gebäudedubletten entfallen. Die Straße zwischen Bahnhof und Industrie liegt östlich der Bahnhofsgleisharfe. Stellwerke stehen passend zur Seilzugführung; die Leitungen laufen unter die Gebäuderückseite statt sichtbar darüber.

Spielstand v15 übernimmt die erweiterten Anschlussgleise und ordnet dortige Fahrzeuge und Ziele mit erhaltenem Abstand zum Gleisende neu zu. Die vorherige Bahnsteig-, Hauptgleis- und Übergabegeometrie bleibt erhalten. Auf Nutzerwunsch wurden für diese Änderung keine Tests ausgeführt.

## Westvorsignal und Signalstandorte

Vv kündigt V automatisch mit einem zweibegriffigen Formvorsignal an. Es steht im kompakten Westzulauf 200 m vor V, gehört zu Bw und besitzt weder Hebel noch eigene Fahrstraße. SpS und SpM stehen jeweils drei Meter außerhalb des Weichenfreihaltebereichs von W05 beziehungsweise W06. F und SpO stehen auf der Bahnhofseite der Straße, fünf Meter auseinander wie A und SpW; für Zugfahrten bleibt F maßgebend. Spielstand v16 übernimmt bekannte v15-Stände, erhält Fahrziele und berücksichtigt die versetzten Signale beim Fortsetzen. Tests wurden auf Nutzerwunsch nicht ausgeführt.

## Gerades Bw-Gleis

Hinter der gebogenen Zufahrt erhält das Bw 90 m gerades Gleis. Schuppen, Untersuchungsbereich, Bekohlung und Wasser stehen passend an diesem geraden Abschnitt; die letzten 60 m für Lokdienste liegen vollständig auf der Geraden. Der dunkelgraue Gebäudestreifen hinter den Bahnhofsgleisen entfällt. Spielstand v17 berücksichtigt das verlängerte Bw-Gleis und erhält dort die Abstände der Fahrzeuge und Ziele zum Gleisende. Tests wurden auf Nutzerwunsch nicht ausgeführt.

Die Stellwerke stehen jetzt näher an den Gleisen: Fw und Fo zehn Meter, Ai zwölf Meter und Bw etwa fünfzehn Meter südlich des Hauptgleises. Die Seilzugbündel verlaufen entsprechend enger zwischen Gebäude und Gleis. Spielstand v18 übernimmt v17 mit den neuen Gebäudepositionen; Fahrzeugpositionen und Fahrstraßen bleiben dabei erhalten. Tests wurden auf Nutzerwunsch nicht ausgeführt.

Baumgrafiken und Wagenausrichtung (0.15.3): Eiche, Linde und Fichte ersetzen die Kreis-Platzhalter in den bisherigen Waldgebieten. Deterministische Verteilung, Kronendurchmesser ca. 4–11 m, feste Beleuchtung; Gleise, Zufahrt und Werkhallen bleiben frei. Fehlende Texturen verwenden den bisherigen Ersatz. Neue Güter- und Personenwagen erhalten aus Fahrzeug-ID und gespeichertem Seed eine reproduzierbare Endausrichtung. Streckeneinfahrten setzen Wagen nicht mehr auf eine einheitliche Ausrichtung zurück. Bestehende gespeicherte Ausrichtungen bleiben erhalten. Ergänzte Prüfungen decken Seed, Identitäten, Positionen, Belegung, Speichern und Streckeneinfahrt ab; auf ausdrücklichen Wunsch keine lokalen Tests ausgeführt.

Die Seilzüge sind feiner gezeichnet und laufen mittig durch eine höchstens 2,4 m breite Einführung hinter dem Stellwerk zusammen. Engere Doppelzüge, kleinere Rollen und schmalere Hervorhebungen passen zur Gebäudegrafik. Reine Darstellungsänderung; auf Nutzerwunsch keine Tests ausgeführt.

Seilzüge nochmals verschmälert: Einführung maximal 1,4 m breit, engere Umlenkspuren und entsprechend kleinere Rollen an Geraden und Richtungswechseln. Auch die Hervorhebung bleibt fein. Keine Tests ausgeführt.

Waldgrafik 0.15.4: Die schrägen Varianten von Eiche, Linde und Fichte sind über den gemessenen Stammfuß verankert und nach Tiefe sortiert. Sechsmal so viele Platzierungskandidaten wie bisher (3000 statt 500, Obergrenze 1200 Bildbäume); Größenvariation, feste Lichtseite und Sperrbereiche bleiben erhalten. Die statische Vegetation verwendet eine eigene Pixi-Rendergruppe und drei geteilte Texturen. Kamerabewegungen blenden vollständig außerhalb liegende Bäume aus; keine Neuerzeugung pro Simulationstakt und keine große zusätzliche Wald-Zwischentextur. Keine lokalen Tests oder Bildratenmessung auf ausdrücklichen Wunsch.

Signal B (Ausfahrt West) wird von Bw bedient. Hebel, Fahrstraßenschalter und Seilzug folgen dieser zentralen Zuordnung. Bekannte v18-Spielstände werden nach v19 übernommen; Fahrzeugpositionen und bestehende Reservierungen bleiben erhalten. Keine Tests ausgeführt.

Die goldene Zungenhervorhebung folgt dem bestehenden Signal-/Weichen-Hover-Schalter und erscheint nur an der überfahrenen Weiche im ausgewählten Stellwerk. Ohne Hervorhebung bleiben die tatsächlichen Zungenlagen neutral sichtbar. Beschriftungen im Optionenfenster sind linksbündig; das vorhandene Schalterlabel bleibt unverändert. Keine Tests ausgeführt.

Waldgruppen 0.15.5: W01 Laubwald, W02 Fichtenwald, W03 Mischwald und W04 Waldrand sind als zusammenhängende Landschaftssprites integriert. Deterministische, leicht überlappende Gruppen ersetzen die vielen Einzelbäume im Waldinneren; an Kanten und in Lücken bleiben Einzelbäume. Die vollständige Bildfläche wird gegen regelmäßig abgetastete Gleise sowie Zufahrt und Werkhallen freigehalten. Gemeinsame Tiefensortierung und Kamerasicht-Ausblendung gelten für beide Vegetationsarten. Vier zusätzliche geteilte Texturen, keine Animation oder Simulationsänderung. Bei fehlenden Waldtexturen bleibt die Einzelbaumdarstellung verfügbar. Keine lokalen Tests oder Bildratenmessung auf Nutzerwunsch.

GitHub-Actions-Korrektur: „Karte einpassen“ berechnet die Ausdehnung aus dem aktuellen lokalen Gleisnetz statt aus festen alten Abmessungen; verlängerte Ladegleise und Bw bleiben vollständig erreichbar. Kartenklicks in den Browserprüfungen warten auf eine initialisierte Kamera und prüfen, dass das Ziel innerhalb der Karte liegt. Fehlgeschlagene Browserläufe stellen Screenshots, Fehlerkontext und Traces als Actions-Artefakt bereit. Verifikation erfolgt über GitHub Actions; keine lokalen Tests gestartet.

Die Browserprüfung der mechanischen Hebelsperren beobachtet positive Beschleunigung bei normalem Tempo und pausiert während der Sperrprüfung. Dadurch hängt sie nicht mehr davon ab, dass der Browser den kurz sichtbaren Beschleunigungs-Höchstwert exakt trifft; anschließend werden Fahrt, Belegungshalt und Freigabe weiterhin geprüft.

Korrektur Issue #18: Der Eintritt von T11 und G8.1 prüft den Streckenblock zwischen Grenze und Einfahrsignal (V: `lead` 100–330 m, N: `approachEast` vollständig und `east` ab 90 m). Ein gekuppelter Zug (auch mit Lok) hinter dem Einfahrsignal blockierte bisher jede Personenzugfahrt aus Westen und damit den gesamten Takt. Belegungen, Reservierungen und vorbereitete Fahrstraßen im Streckenblock sperren weiterhin; nach Räumung wird fortgesetzt. Blockabschnitte werden generisch von Hauptsignal zu Hauptsignal aus den Signalstandorten abgeleitet (`src/simulation/blocks.ts`), zusätzliche Signale teilen Blöcke automatisch. Neue Kartenoption **Blockabschnitte** im Popup „Ansicht & Stellwerk“ (standardmäßig aus): grün frei, gelb reserviert, rot besetzt; Querstriche markieren Signalstandorte. Spielstandformat v19 unverändert. Regressionstests in `tests/integration/traffic-entry.test.ts` und `tests/unit/blocks.test.ts`.

Korrektur Issue #17: Bei aktiver Fahrstraße erschien unter der Hebelleiste eine Statuszeile, deren Knöpfe die allgemeine Mindesthöhe und Außenabstände erbten (64 px statt 25 px). Die Stellwerksleiste hat eine feste Höhe, daher wurden Weichen-/Signalhebel und Fahrstraßenschalter während der Fahrt um etwa 64 px gestaucht. Der Fahrstraßenstatus (z. B. F-c1 · Gl2 mit Auflöseknopf) steht jetzt kompakt rechts in der Kopfzeile fester Höhe; die Hebelzeile behält in Ruhe, während der Fahrt und bei Pause dieselbe Höhe. Browser-Regressionstest ergänzt.

Korrektur Issue #16: Blöcke enden jetzt an Hauptsignalen **und** an den Grenzzeichen der Weichen; Weichenbereiche sind eigene Blöcke, Gl1–Gl4 getrennte Gleisblöcke. Zugfahrstraßen benötigen alle befahrenen Blöcke frei (Gleisfreimeldung, geprüft beim Erteilen); eine Zugfahrt in ein Gleis mit abgestellten Wagen wird auch dann abgewiesen, wenn die Wagen hinter dem Haltepunkt stehen. Rangierfahrstraßen dürfen in belegte Gleisblöcke und enden am Kuppelpunkt; Weichenbereiche und konfligierende Fahrstraßen bleiben gesperrt. Mehrere getrennte Verbände in einem Gleis sind möglich. Spielstandformat v19 unverändert. Bestehende Tests, die Zugfahrten in belegte Gleise erwarteten, prüfen jetzt Gl4 bzw. die Rangierfahrstraße. Regressionstests in `tests/integration/shunting-occupied.test.ts` und `tests/unit/blocks.test.ts`.

Korrektur Issue #21: Im manuellen Stellwerk bleibt eine von einer Fahrt übernommene Fahrstraße nach der Durchfahrt als **befahrene Fahrstraße** bestehen (`usedBy`). Weichen-, Abschnitts- und Kreuzungssperren sowie der Konfliktschutz gegen andere Fahrten bleiben erhalten, bis der Spieler den Fahrstraßenschalter („BEFAHREN“) zurücklegt. Das Signal fällt nach der Durchfahrt auf Halt; eine befahrene Fahrstraße erteilt keine weitere Fahrerlaubnis. Nur der durchgefahrene Verband darf sich darin weiterbewegen. Die Belegung durch Fahrzeuge wird weiterhin laufend aktualisiert. Im Automatikmodus unverändert. Spielstandformat v20; v19-Stände werden unverändert übernommen. Regressionstests in `tests/integration/manual-route-release.test.ts`.

Issue #1 · Gleisfreimeldung und Wartegründe: Die Kopfzeile der Hebelbank zeigt für das gewählte Stellwerk eine Freimeldelampe je Block (Weichenbereiche, Zufahrten, Harfen, Gl1–Gl4): grün frei, gelb reserviert, rot besetzt. Der Tooltip nennt belegende Verbände (z. B. „Om 41201 + 2 Fahrzeuge“) und reservierende Fahrstraßen; beim Überfahren wird der Block auf der Karte hervorgehoben. Ein langer Verband hält jeden berührten Block besetzt, bis der letzte Wagen ihn geräumt hat. Konflikt- und Sperrmeldungen nennen den konkreten Verband bzw. die Gegenfahrstraße mit Startsignal und Ziel; Fahraufträge übernehmen diese Gründe in beiden Stellwerksmodi. Fahrstraßenschalter unterscheiden BELEGT, KONFLIKT, SIGNAL und WEICHEN; bei WEICHEN nennt der Tooltip die umzulegenden Weichen. Weichenbereiche reichen jetzt bis an ein höchstens 5 m hinter dem Grenzzeichen stehendes Hauptsignal (keine 3-m-Splitterblöcke an P1/Q1). Die Anzeige wird aus dem Snapshot abgeleitet und verändert keine Reservierung. Regressionstests in `tests/integration/track-detection.test.ts` und Browserprüfung.

Korrektur Stellwerksgrenzen: Fo-Fahrstraßen (P, P1, Sp2o–Sp4o) reichten bis auf die Strecke bzw. zu Säge und Werk und sperrten dabei W05/W06 von Ai. Fahrstraßen enden jetzt 5 m vor dem ersten maßgebenden Signal eines anderen Stellwerks (Zugfahrt: Hauptsignal oder eigenständiges Gleissperrsignal wie SpI; Rangierfahrt: Gleissperrsignal). Fo endet vor SpI, Ai übernimmt ab SpI; ebenso enden Sp2w–Sp4w vor SpDw (Bw), SpD und V vor SpW (Fw) und SpS/SpM vor SpO (Fo). Eine Zugfahrt nach Osten benötigt damit P1 (Fo) und SpI (Ai). Invariante: keine Fahrstraße eines Stellwerks sperrt fremde Weichen (Integrationstest).

Nachtrag zu #16: Fahrstraßen lassen sich auch in einen belegten Block sperren, solange sich ihr Fahrweg nicht mit Fahrzeugen, Weichenbereichen oder anderen Fahrstraßen überschneidet. Beim Sperren erscheint ein Hinweis (Toast und Log) mit dem belegenden Verband. Das Hauptsignal einer solchen Zugfahrstraße bleibt auf Halt, bis der Block frei ist; eine Rangierfahrt über das zugehörige Gleissperrsignal (z. B. SpW bei A) bis an das Hindernis ist möglich. Fahrstraßenschalter zeigen dann BELEGT, bleiben aber bedienbar. Lokale Tests für diesen Nachtrag auf Nutzerwunsch erst über die GitHub-Prüfung.

Korrektur Signalannäherung: Fährt ein Zug mit Fahrauftrag auf den Halt vor einem Signal zu und wird das Signal während der Annäherung auf Fahrt gestellt, verlängert sich der laufende Auftrag in der Bewegung (gleiche Prüfungen wie beim Anfahren: Fahrweg, Weichen, Blockfreiheit, Übernahme vorbereiteter Fahrstraßen). Der Zug bremst nicht mehr bis zum Halt und fährt neu an; scheitert die Verlängerung, bleibt der bisherige Halt unverändert. Besuchszüge (T11/G8.1) halten weiterhin planmäßig vor dem Einfahrsignal, bevor ihre Einfahrt angefordert wird. Regressionstest `tests/integration/signal-approach.test.ts`; lokal auf Nutzerwunsch nicht ausgeführt.

Flüssige Zugbewegung: Fahrzeuge sprangen bisher höchstens 20-mal je Sekunde (je Simulationsschritt) und unregelmäßig mit der Snapshot-Ankunft. Die Darstellung interpoliert jetzt zwischen den Snapshots mit Bildschirmfrequenz; die Simulation bleibt im festen 50-ms-Takt deterministisch. Lokal auf Nutzerwunsch nicht getestet.

Issue #22 · Gleismarker statt fester Meterwerte: Das Netz führt gerichtete Marker (`stopMarkers`). Halttafeln: Gl1 je Richtung an den Bahnsteighalten (Ost 360 m, West 260 m; Zugfahrstraßen nach Gl1 enden jetzt dort statt bei 300 m), Gl2/Gl3 an den bisherigen Fahrstraßenzielen, Gl4 Ost 150 m und West 100 m (bisheriger G8.1-Zustellhalt; Fahrstraßen F/SpO → Gl4 enden jetzt dort), Streckengrenzen West/Ost. Rangierhalttafeln (Ra 10) auf `lead` bei 100 m (Signal V) und `east` bei 90 m (Signal N), jeweils auswärts: Rangierfahrten enden davor, Rangierfahrstraßen ebenso; Zugfahrten sind nicht betroffen. Prellböcke mit Haltscheibe (Sh 2) 10 m vor dem Ende von Lokschuppen, Säge und Werk begrenzen jede Fahrt. Darstellung als prozedurale Tafeln, Kartenoption „Haltetafeln“. H-Tafeln stehen nur am Bahnsteig (Gl1); die übrigen Haltepunkte (Gl2–Gl4, Streckengrenzen) wirken als Fahrstraßenziele ohne Tafel am Gleis. Spielstandformat v21; v20-Stände erhalten die Marker bei der Migration, historische Netze bleiben unverändert gültig. Tests in `tests/integration/stop-markers.test.ts`.

Issue #2 · Streckenblöcke Westhafen und Lindenau: Jede Strecke führt eine Erlaubnisrichtung (Einfahrt/Ausfahrt) und einen Rückblock. Fahrstraßen und Fahrten auf die Strecke fordern die passende Erlaubnis an; der Nachbarbahnhof stimmt derzeit immer zu, sofern die Strecke frei ist (Schalter „⇄“ zum Anfragen im Stellwerk Bw bzw. Ai). Gegenfahrten erhalten nie gleichzeitig eine Erlaubnis. Verlässt ein Zug die Grenze, bleibt der Block besetzt, bis nach 3 Betriebsminuten der Rückblock vom Nachbarbahnhof eintrifft; bis dahin warten Folge- und Gegenfahrten außerhalb bzw. vor dem Signal. Einfahrende Besuchszüge geben den Block frei, sobald ihr letzter Wagen ihn geräumt hat. Das Streckenblockfeld in der Kopfzeile zeigt Richtung, Zustand, Zug und Rückblock-Restzeit. Besuchszüge bleiben bis zur Mehrzug-Disposition (#4) nacheinander, um Verklemmungen auf Gl1/Westzufahrt zu vermeiden. Spielstandformat v22. Tests in `tests/integration/line-blocks.test.ts`.

Aufräumen: Spielstände älterer Versionen werden nicht mehr migriert, sondern beim Laden mit „Spielstand vX wird nicht unterstützt“ abgewiesen (`save.ts` von 1686 auf rund 790 Zeilen, Migrationstests und Fixtures v1/v2 entfernt; die Fixtures für die Kreuzungstests bleiben). Alle Code- und CSS-Kommentare wurden entfernt (307), Werkzeug-Direktiven ausgenommen. Ältere Abschnitte dieser Datei, die Migrationen beschreiben, sind historisch.

Issue #3 · Flankenschutz und Stellwerkszustimmung: Jede Fahrstraße sichert für ihre Weichen den nicht befahrenen Zweig: zur Weiche zeigende Gleissperrsignale müssen Halt zeigen, Schutzweichen im Nahbereich (300 m) die abweisende Lage einnehmen. Schutzelemente gehören zur Reservierung, werden beim Sperren atomar geprüft (manuell: Ablehnung mit „Flankenschutz: … stellen“, ohne Teilsperre; automatisch: Schutzweichen werden mitgestellt und bei Ablehnung zurückgestellt) und erst mit der geschützten Weiche freigegeben. Ein Flankenschutz leistendes Signal lässt sich nicht auf Fahrt stellen (Hebel zeigt FLANKE); Weichenhebel nennen die schützende Fahrstraße. Schutzelemente anderer Stellwerke werden als „Zustimmung <Stellwerk>“ ausgewiesen; im heutigen Netz liegen alle Schutzelemente im eigenen Stellwerk. Fahrstraßenschalter zeigen die Schutzelemente im Tooltip und den Zustand FLANKE. Spielstandformat v23. Tests in `tests/unit/flank-protection.test.ts` und `tests/integration/flank-protection.test.ts`.

Issue #20 · Stellwerksanleitung: `docs/STELLWERK.md` beschreibt Aufbau und Bedienung der Stellwerke Fw/Fo/Ai/Bw, alle Signalbilder, Halttafeln, Blöcke und Freimeldung, Weichen, Fahrstraßenzustände, Flankenschutz und Zustimmung (#3), Streckenblock, Zug- und Rangierfahrten einschließlich Kuppeln in besetzten Gleisen (#16), Schritt-für-Schritt-Beispiele und typische Fehler. Die Bildschirmfotos unter `docs/images/stellwerk/` stammen aus dem laufenden Spiel; geplante Funktionen sind gekennzeichnet. Reine Dokumentation.

Handbuch im Spiel: Der Reiter „Handbuch“ hat die Kapitel „Erste Schritte“ (aktualisiert für den manuellen/automatischen Modus) und „Stellwerk“. Das Stellwerkskapitel erklärt Ablauf, Weichen und Hebel, Signalbilder, Gleismarker, Fahrstraßenschalter, Freimeldung und Streckenblock, Flankenschutz, Zug-/Rangierfahrt und typische Meldungen in aufklappbaren Abschnitten. Die Darstellungen sind die echten prozeduralen Spielgrafiken (Formsignale Hp 0/1/2, Vorsignal, Gleissperrsignal 14/14a, Hebel, Weichendiagramm und -laterne, Schalter, Lampen) sowie Tafeln im Kartenstil; ein Link führt zur ausführlichen `docs/STELLWERK.md`.

Gleismarker (H-Tafeln, Ra 10, Prellböcke mit Sh 2) werden immer auf der Karte gezeichnet; der Anzeigeschalter „Haltetafeln“ entfällt.

Handbuch · Kapitel „Fahrzeuge“: Lok auswählen und fahren, Rangier- und Zugfahrt, Kuppeln und Trennen, Lokdienst, Wagen beladen und abholen, mit den Seitenansichten der Fahrzeuge. Eine als „geplant“ gekennzeichnete Vorschau zeigt die vorgesehene Tastatursteuerung aus #12 (Kamera, Pause, Fahrziel, Anhalten, Richtung, Kuppeln, Betriebsart, Fahrzeugwechsel).

Issue #12 · Tastatursteuerung: Kürzel lösen die sichtbaren Bedienelemente aus und nutzen damit dieselben Commands und Sperrprüfungen wie die Maus; gesperrte Aktionen bleiben gesperrt. Kontextabhängig: „Immer“ (WASD/Pfeile Karte, +/− Zoom, 0 Einpassen, Leertaste Pause, 1–4 Tempo, N nächste Lok, B Stellwerkleiste, Esc Abbrechen/Schließen), „Lok ausgewählt“ (Z Fahrziel, H Anhalten, R Richtung, K Ankuppeln, T Rangier-/Zugfahrt), „Stellwerkleiste“ (Q/E Stellwerk wechseln), „Weiche“ (U umstellen, F im Detail), „Signal“ (G stellen, F im Detail); die Auswahl hat Vorrang vor „Immer“. Keine Auslösung in Eingabe- und Auswahlfeldern oder mit Strg/⌘/Alt; gehaltene Tasten wiederholen nur Kamerabewegungen. Tab/Enter bedienen Hebel und Schalter mit sichtbarem Fokusrahmen. Bedienelemente zeigen ihr Kürzel im Tooltip und als `aria-keyshortcuts`. Das Handbuch-Kapitel „Tastatur“ listet alle Aktionen nach Kontext und erlaubt das Umbelegen (Konflikte im selben Kontext werden aufgelöst und gemeldet, Standard je Aktion oder für alle); die Belegung liegt im Browser (`localStorage`), nicht im Spielstand. Tests in `tests/e2e/keyboard.spec.ts`.

Issue #13 · Blockstelle Lindenau und selbsttätige Blocksignale: Die Strecke nach Lindenau erhält bei 400 m der Zufahrt Ost die Blockstelle Bk mit den Formblocksignalen Bk1 (Einfahrt) und Bk2 (Ausfahrt) sowie ihren Vorsignalen Vbk1 und Vbk2 jeweils 250 m davor. Sie teilen den Streckenblock in Raumabschnitte; Erlaubnis, Belegung und Rückblock werden über alle Abschnitte der Strecke geführt (`lineBlocksOf`). Im Selbstblock folgt das Signalbild allein der Freimeldung des folgenden Abschnitts, fremden Fahrstraßen, Rückblock und Erlaubnisrichtung; hinter der Zugspitze fällt es auf Halt. Wahlweise Bedienung von Hand über das Blockstellenfeld (Lämpchen je Signal, Schalter SELBSTBLOCK/VON HAND); dann ist zusätzlich der Signalhebel nötig. Umschalten wird abgewiesen, solange eine Fahrt Fahrterlaubnis über ein Blocksignal hat. Blocksignale erzeugen keine Fahrstraßen; Züge warten davor wie vor jedem Hauptsignal. Spielstandformat v24 (`blockPosts`). Tests in `tests/integration/block-signals.test.ts`, `tests/unit/blocks.test.ts` und E2E.
