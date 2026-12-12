# Manuelles Stellwerk – Fahrweg, Freigabe und Fahrtauftrag

Entwurfsgrundlage ist `origin/main` bei `088d6439`. Die Reproduktionen stammen aus den verlinkten Berichten. Die Codeprüfung ergänzt sie. Die Regeln sollen auch nach einem Umbau der Stellwerksgrenzen gelten.

Der Plan beschreibt auch weiterführende Testvarianten. Für die automatisierte Prüfung verwendet `tests/integration/manual-signals-scenes.test.ts` Falkenried und alle über `testLevels()` registrierten Netze. Der Test setzt den Fahrzeugbestand zurück und prüft jedes Signal sowie die vom Fahrstraßenkatalog gelieferten Wege im manuellen Stellwerk. Ebenen ohne Signale erscheinen als übersprungen. Die gespiegelten Versuche in `tests/integration/manual-signal-network.test.ts` prüfen zusätzlich tatsächliche Fahrten mit unabhängig vorgegebenen Zielen.

Im Automatikbetrieb fordert derselbe Katalog Ziele per `prepareRoute` an. Handweichen werden vor Ort gestellt. Bei mehreren Wegen zum selben Ziel muss der gewählte Pfad im Katalog enthalten sein. Die Tests prüfen die Weichenverschlüsse dieses Pfads sowie die Rücknahme der Stelländerungen bei abgewiesener Zugfahrt. `automatic-signal-network.test.ts` prüft die Fahrt in beiden Richtungen. `automatic-service-day.test.ts` simuliert den ersten Betriebstag ohne den vom Spieler zu rangierenden Expressgutwagen und lässt begonnene Fahrten bis 22 Uhr auslaufen. Maßgeblich sind tatsächlich begonnene Umläufe, da `nextSlot` verpasste Taktlagen überspringt.

## 1. Das Verhalten vor dem Umbau festlegen

Die drei Entscheidungen getrennt prüfen. Welcher gerichtete Weg ist gesichert? Welche Fahrt darf ihn wie weit befahren? Welcher Auftrag bleibt danach bestehen? Ein gezogener Hebel allein beantwortet keine dieser Fragen vollständig.

Für [#306](https://github.com/Skanky0815/IronJunction/issues/306) gilt weiterhin [ADR 0012](adr/0012-signal-stations-and-lever-dependency.md). Ein gemeinsamer Schalter sichert den Weg. Der Hauptsignalhebel braucht die vorherige Freigabe des zugehörigen Gleissperrsignals. Die Gegenprobe versucht die unzulässige Hebelfolge und prüft die Ablehnung.

## 2. Ebenenunabhängige Versuche in Vitest

Unter `tests/helpers` ein kleines Netz aus `emptyNetwork`, realen Gleisgeometrien, Freimeldegrenzen und Blöcken aufbauen. Die Geometriehelfer aus `src/test-levels/kit.ts` sind wiederverwendbar. Kein Laden einer benannten Testebene und keine Abhängigkeit von Falkenried, Fahrplan oder Kartenkoordinaten. Alle für den Versuch benötigten Zustände explizit initialisieren.

- Grundform mit Zulauf, äußerem Hauptsignal, zweiter Signalstelle mit gekoppeltem Sperrsignal, Weiche und zwei Zielgleisen mit Haltepunkten. Am anderen Ende ein zunächst geschlossenes Folgesignal. Varianten mit einem und zwei Stellwerken, mit gespiegelter Fahrtrichtung und umbenannten IDs. Eine Variante teilt den Zulauf durch einen zusätzlichen Gleisknoten.
- Ergänzungen für Gruppenausfahrt, eigenständiges Sperrsignal, Flankenschutz, Handblock und Rangierhalttafel nur in den jeweils betroffenen Tests. Ein kurzer und ein langer Verband unterscheiden Vorbeifahrt der Spitze von Räumung durch den Schluss.
- Das Netz liefert benannte Rollen an die Tests. Die erwarteten Wege, Haltepunkte und Grenzen stehen unabhängig vom produktiven Fahrstraßenfinder im Versuch. Falsche Gleiswahl muss auch dann auffallen, wenn UI und Simulation denselben Fehler machen.
- Ab dem Startzustand ausschließlich echte Commands und 50-ms-Ticks. Weichen stellen, verriegeln, Signal bedienen, fahren und auflösen sind getrennte Schritte mit jeweils geprüfter Wirkung. `tests/helpers/manual-routes.ts` löst benutzte Wege automatisch auf und kombiniert Sperren und Freigabe. Das würde hier Fehler verdecken.
- Auf Ereignisse mit fester Tickgrenze warten. Bei Fehlern die letzten Zustandswechsel mit Tick, Front und Schluss, Geschwindigkeit, Phase, Auftrag, Wartegrund, Hebel, Signalbild, Freigabe und Reservierungsinhaber ausgeben. Freigabe früh vor Bremsbeginn, während der Annäherung und nach Stillstand auslösen. Bei rechtzeitiger Freigabe die gesamte Passage auf Zwischenhalt und falschen Funk prüfen.

| Ausgangslage                                                    | Erwartung                                                                                                                         |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Nur Weg verriegelt, auch nach Laden                             | Keine Fahrt, Weichen und Flanken gesichert                                                                                        |
| Nur Rangierfreigabe, Ziel frei                                  | Rangierfahrt passiert, Zug wartet vor dem Hauptsignal                                                                             |
| Hauptsignal zuerst ziehen                                       | Ablehnung, beide Signale bleiben auf Halt                                                                                         |
| Gleissperrsignal und danach Hauptsignal ziehen, Ziel frei       | Zug passiert, Gleissperrsignal bleibt bei gezogenem Hauptsignal verschlossen                                                      |
| Zielwagen hinter freiem Zulauf                                  | Rangierfahrt endet am ersten zulässigen Kuppelpunkt, Zugfreigabe bleibt gesperrt                                                  |
| Belegter Zulauf, Kreuzung, falsche Schutzweiche oder Gegenfahrt | Keine konfliktträchtige Freigabe, keine teilweise erworbenen Ressourcen                                                           |
| Erst nur erster Abschnitt frei                                  | Bis vor das nächste maßgebliche Halt fahren, Auftrag behalten, nach Freigabe genau einmal weiterfahren                            |
| Spitze vorbei, Schluss noch davor                               | Signal fällt auf Halt, Hebel bleibt gesperrt, keine zweite Erlaubnis aus derselben Vorbereitung                                   |
| Schluss geräumt                                                 | Fahrzeugressourcen abschnittsweise frei, manuell benutzte Fahrstraße bis zur Auflösung geschützt                                  |
| Gruppenausfahrt oder Handblock                                  | Nur das zugehörige Gleis erhält Erlaubnis, Gegenrichtung und Rückblock bleiben wirksam                                            |
| Ausziehen mit und ohne Zustimmung                               | Platz für den ganzen Verband prüfen, Ra nur mit Zustimmung und gesichertem Folgeweg überfahren, Zugfahrt unabhängig von Ra prüfen |

Jede erlaubte und gesperrte Fahrt am selben Weg in getrennten frischen Zuständen prüfen. Zusätzlich bei laufender Fahrt auf Überlappungen, Positionssprünge, verlorene Fahrzeuge und unzulässige Übergänge prüfen. Speichertests mit einem regulär validierbaren Netz durchführen, da Testebenen die Spielstandprüfung umgehen.

## 3. Gemeinsamen Schalter bis zur Simulation durchziehen

Erster vertikaler Fall ist [#312](https://github.com/Skanky0815/IronJunction/issues/312). `mergeJoint` lässt den Hauptsignal-Eintrag übrig. `preparedVehicle` leitet daraus eine Zugfahrt ab. Nur die Rangierplanung berücksichtigt in `buildPreparedRoute` den Halt vor einem Hindernis. Die spätere Prüfung in `preparedAuthorizes` kommt für einen bereits abgewiesenen Weg zu spät.

1. Für denselben gerichteten Weg die zulässigen Varianten einschließlich ihrer Endgrenzen erhalten. Den gemeinsamen Teil einmal verriegeln. Abweichende Weichenwege getrennt lassen. Bei einer Verlängerung über Ra oder eine Stellwerksgrenze die zusätzlichen Ressourcen separat prüfen und sichern.
2. Gemeinsame Konflikte beim Sperren prüfen. Variantenbezogen den tatsächlich nutzbaren Abschnitt bestimmen. Ein Zielwagen darf nur die Annäherung bis zur erreichbaren Kupplung erlauben. Keine pauschale Ausnahme für das letzte Gleis. Bei Freigabe und Übernahme erneut prüfen, auch wenn sich die Belegung seit der Vorbereitung geändert hat.
3. Schalter, Hebel, Signalbild, Wartegrund und Fahrbefehl aus derselben fachlichen Prüfung ableiten. Beim Übernehmen alle Ressourcen atomar erwerben. Eine Ablehnung erhält Vorbereitung und bisherigen sicheren Fahrweg. Bei Formatänderung `SAVE_VERSION` erhöhen und alte Stände regulär abweisen.
4. Mit React Testing Library und `tests/ui/harness.tsx` den sichtbaren Einzelschalter F/SpO nach Gleis 2 bedienen. T3 an G 11190 heranfahren und kuppeln, F bleibt auf Halt. Freies Gleis, besetzter Zulauf und Westseite als Gegenproben. Kein direkter SpO-Sperrbefehl als Ersatz für den Schalter.

## 4. Fahrende und wartende Dienste denselben Weg auswerten lassen

Die Wegverfolgung aus `station-arrival.ts` und `journeys.ts` auf eine gemeinsame gerichtete Suche zurückführen. Vorbereitete Absicht und aktuell befahrbare Abschnitte getrennt zurückgeben. Signalposition vor der Spitze, Richtung, Anschluss, Fahrtart, Inhaber und erlaubtes Ende prüfen. Keine fremden oder bereits verbrauchten Freigaben übernehmen. Ein späterer Abschnitt darf noch gesperrt sein.

Der Dienst bestimmt das zulässige Betriebsziel. Die Simulation prüft und reserviert den nächsten Abschnitt mit der bestehenden Sicherungslogik. Bei laufender Fahrt nur einen kompatiblen, noch nicht befahrenen Weg ändern. Erst nach erfolgreicher Übernahme Ziel, Warteziel und Dienstphase gemeinsam aktualisieren. Bei Ablehnung bleibt der bisherige sichere Halt wirksam. Im Stillstand denselben Entscheidungsweg ohne neuen Spielerauftrag verwenden. Manuellen Abbruch respektieren.

1. [#311](https://github.com/Skanky0815/IronJunction/issues/311) zuerst absichern. In `transfer-run.ts` sowohl `handOverAtSignal` als auch `handOverAtRouteEnd` berücksichtigen. Vor N und am Ende einer Teilfahrstraße bleibt die Rückkehr aktiv. Erst am gültigen Bahnhofshalt übergeben und Ankunft genau einmal buchen. Die bisher gegenteilige Erwartung in `transfer-entry.test.ts` ersetzen. Frühe, späte und ausbleibende Freigabe sowie Laden im Halt mit Zugkennung, Wagen, Ladung und Entladeauftrag prüfen.
2. [#313](https://github.com/Skanky0815/IronJunction/issues/313) in `passenger-platforms.test.ts` vor dem ersten Signalhalt beginnen. `tickPassengerTrain` kehrt bei laufendem Ziel früh zurück und `passengerStop` friert bereits in `arriving` ein. Die gültige Bahnsteigzuweisung vor der Fahrwegverlängerung berücksichtigen. P 802 von Gleis 1 nach 2 und in der Gegenrichtung prüfen. Kein Stillstand vor rechtzeitig freiem F, kein falscher Gleiswunsch, Türen erst im Stillstand am richtigen Bahnsteig. Bei spätem F regulär warten. Bestehende Regeln für verfehlte Halte erhalten.
3. [#310](https://github.com/Skanky0815/IronJunction/issues/310) separat untersuchen. Der Bericht bestätigt keinen dauerhaften Stillstand im Nachbau. In `through.ts` aktuelles Etappenziel und endgültiges Streckenziel getrennt beobachten. Dg 6702 bei geschlossenem Ausfahrsignal vollständig ins geeignete Gleis fahren lassen. Weichen des Gegenkopfs variieren, zu kurzes und belegtes Gleis ablehnen. Bei Stillstand das erste abweichende Ereignis auswerten. Keine Sonderregel für Zugnummer oder Gleis 3.

## 5. Abnahme und Reihenfolge

Zuerst die kleine Versuchsanordnung und die konkreten Regressionen schreiben. Danach die neutrale Verriegelung und die Dienständerungen in getrennten Schritten umsetzen. Vor dem Kartenumbau aus #306 den vollständigen Fo-Fall prüfen. Anschließend dieselben Tests mit geänderten Stellwerksgrenzen wiederholen. Die automatische Gleiswahl und bestehende Schutzprüfungen als Vergleich mitführen. Geänderte Bedienregeln im Handbuch und fachliche Entscheidungen in der Architektur aktualisieren. Automatisierte Läufe gemäß Projektregel erst nach Abnahme oder ausdrücklichem Testauftrag.
