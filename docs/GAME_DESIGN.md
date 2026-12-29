# Rail & Freight – Spielentwurf

Der Spieler leitet ein mitteleuropäisches Eisenbahnunternehmen. Die zentrale logistische Einheit ist der einzelne Güterwagen: Seine Identität, Position, Ladung und sein Ziel bestehen unabhängig vom temporären Zugverband fort.

Die langfristige Spielschleife verbindet Leerwagenbereitstellung, Zustellung, Beladung, Abholung, Sortierung im Rangierbahnhof, Streckenverkehr, Entladung und Wiederverwendung. Jeder Schritt benötigt echte Fahrzeuge und nutzbare Infrastruktur. Leerfahrten, Wartung, Energie, Personal und Infrastruktur verursachen Kosten. Fahrzeuge müssen Werkstätten physisch erreichen.

## Erster spielbarer Ausschnitt

Falkenried ist eine vorbereitete, frei geometrische Betriebsstelle ohne Kachelraster. Die preußische T3 kann sechs Wagen von zwei Wagengruppen aufnehmen, ziehen, schieben und in anderen Gleisen abstellen. Weichenstellung, belegte Abschnitte, geordnete Verbände und verfügbare Gleislänge bestimmen gültige Bewegungen. Drei parallele Übergabegleise oberhalb der geraden Durchfahrt werden über beidseitige Gleisharfen erreicht. Sie besitzen ein gemeinsames Gruppenausfahrsignal und örtliche Gleissperrsignale.

Der Spieler stellt Weichen direkt oder über vier örtliche Hebelstellwerke, weist der Verbandsspitze ein Ziel zu, kuppelt im Stillstand und trennt an einer konkreten Stelle. Die Lok beschleunigt abhängig von der Verbandsmasse und bremst vorausschauend. Der Spieler wählt ein Fahrziel; die Lok reserviert den Fahrweg atomar und fährt bei Freigabe selbstständig, wartet vor Halt zeigenden Signalen und setzt nach erneuter Prüfung fort. Am Ziel endet der Auftrag; im manuellen Stellwerk bleibt die befahrene Fahrstraße bis zur Auflösung durch den Spieler bestehen. Geräumte Weichen werden hinter dem letzten Wagen freigegeben; nach der letzten Weiche darf die Fahrstraße bereits während der Fahrt aufgelöst werden. Die Kamera und die Bedienung sind von der Simulation unabhängig. Ein Fahrzeugpark und ein kompaktes Handbuch unterstützen den Einstieg. Debug-Belegungen und Betriebsmeldungen machen die Simulation nachvollziehbar.

## Darstellung

Ruhige natürliche Farben, prozedurale Wiesen, Wälder, Felder, Straßen, Wasser und Industriebauten. Fahrzeuge und Weichen sind einzeln sichtbar und auswählbar. Freigegebene Kartenbilder für Fahrzeuge, Gebäude und Bäume liegen als WebP vor; alles andere ist prozedural. Webfonts werden nicht benötigt.

## Bewusste Grenzen

Die Industriebauten produzieren und verbrauchen Waren nach einfachen Rezepten, jedoch ohne Vergütung. Die Lokstation bietet vereinfachte Versorgung und Reparatur. Form-/Gleissperrsignale sind als vereinfachte historische Erlaubnislogik vorhanden. Kein Bauen. Gemeinsame Partien zweier Bahnhöfe sind ein Prototyp (#14). Die tatsächliche Betriebsmechanik hat Vorrang vor Wirtschaft und automatisierter Rangierplanung.

## Historischer Rahmen und Gleisbau

Falkenried orientiert sich an einer preußisch geprägten Betriebsstelle um 1920. Eine T3 rangiert kurze offene und gedeckte Wagen. Mechanische Haupt- und Gleissperrsignale mit örtlichen Signalhebeln ergänzen die Hebelstellwerke. Bahnhof und Fahrzeugnummern sind fiktiv; konkrete Bauarten werden stilisiert und die historischen Betriebsregeln noch nicht vollständig abgebildet.

Die Gleise bestehen aus tangential verbundenen Kreisbogennäherungen und Geraden. Weichenzungen, Herzstücke und Radlenker sind im Detailzoom sichtbar. Die frühere kreuzende Werksverbindung wurde entfernt; die Betriebe besitzen getrennte Stumpfgleise.

## Betriebsart und Lokdienst (0.4)

Rangierfahrten verwenden gerichtete Gleissperrsignale; Hauptsignale bleiben Hp 0. Zugfahrten benötigen Hauptsignalfreigabe und freie Blöcke auf dem gesamten Fahrweg; ein Gleis gilt als besetzt, sobald irgendwo zwischen seinen Grenzzeichen ein Fahrzeug steht. Rangierfahrten dürfen in besetzte Gleise einfahren, um an Wagen heranzufahren, anzukuppeln oder Wagen dazuzustellen; sie halten selbsttätig am Kuppelpunkt. Blöcke enden an Hauptsignalen und Grenzzeichen. Die Auswahl wird vor Festlegung getroffen. Ein kleiner erreichbarer Lokschuppen bietet Kohle und Reparatur mit laufender Betriebszeit; Wasser ist ausschließlich am Wasserkran vor dem Bw-Schuppen erhältlich, mit aus der jeweiligen Wasserluke berechnetem Anhaltepunkt. Versorgung ist an Stillstand, aufgelöste Fahrstraße und den tatsächlichen Standort gebunden.

## Wagenaufträge und Stellwerkswahl (0.6)

Wagen erhalten konkrete Lade-/Entladeaufträge. Offene Wagen holen Schotter, gedeckte Wagen entladen Stückgut oder laden Holz im Sägewerk. Physische Zustellung in die Ladezone, Stillstand und aufgelöste Fahrstraße bestimmen den Arbeitsbeginn. Nach den Ladezeiten ändern sich Tonnage, Beschleunigung und Abholreife; die G8.1 übernimmt nur fertige Aufträge. Mehrere passende Wagen können parallel bedient werden. Wirtschaftliche Abrechnung bleibt offen.

Die globale Stellwerkswahl trennt Fahrdienstleitung und Lokführer. Automatisch werden benötigte Weichen beim Festlegen gestellt; die G8.1 erhält automatisch ihre gesicherten Fahrten. Manuell zeigt ihr Lokführer die nächsten Fahrwegwünsche und wartet auf Weichen, eine verriegelte Fahrstraße und die Signalfreigabe. Die erste freie Anfahrt endet in beiden Modi fünf Meter vor dem ersten Einfahrsignal.

## Wiederkehrender Verkehr (0.7)

Die G8.1 stellt neue Auftragswagen zu und übernimmt fertig gemeldete Abholzüge. Jeder Umlauf wird einzeln angefordert, einen Wiederholungstakt gibt es nicht. Eine T11 mit drei Abteilwagen hält regelmäßig 60 Betriebssekunden am Bahnsteig und fährt in wechselnder Richtung weiter. Außerhalb warten Besuchszüge auf freie Infrastruktur; der Spieler bleibt für Rangierarbeit und Fertigmeldung zuständig. Fahrpläne sind vereinfachte Betriebsintervalle ohne Offline-Nachlauf.

Die T3 fährt bei einem Ziel bis zum nächsten zuständigen Halt zeigenden Signal vor und merkt ihr ursprüngliches Ziel. Manuell kann der Bediener die vorbereitete Fahrstraße anschließend am Signalhebel freigeben. Automatische Weiterfahrt prüft Fahrweg und Belegung erneut.

## Warenwirtschaft (#5)

Der Spieler transportiert Waren, erzeugt aber nicht deren Bedarf. Das Sägewerk verarbeitet Rundholz zu Schnittholz (2 t je Stunde, 75 % Ausbeute, 06–18 Uhr) und verbraucht Stückgut als Betriebsbedarf. Das Schotterwerk bricht in zwei Schichten 9,5 t Schotter je Stunde, also 152 t oder zehn Wagen am Tag. Falkenried verbraucht als Stadt 71 t am Tag: 30 t Kohle, 15 t Ziegel, 6 t Kartoffeln, 6 t Seefisch, 12 t Stückgut und 2 t Expressgut (#417). Westhafen verbraucht als Kreisstadt 196 t am Tag: 90 t Kohle, 30 t Kartoffeln, 18 t Seefisch, 30 t Schnittholz und 28 t Stückgut; die Großstadt nimmt dort jede Hafenware ab. Expressgut kommt nur mit dem Eilgüterwagen, der Rest über Aufträge. Lindenau liefert Kohle, Rundholz, Ziegel, Kartoffeln und Stückgut und nimmt Schotter und Schnittholz auch über seinen Bedarf hinaus ab; Westhafen nimmt Schnittholz und Schotter ab. Alle Werte sind Balancing-Parameter.

Sinkt ein Eingangslager unter seinen Mindestbestand oder füllt sich ein Ausgangslager, entsteht ein Bedarf und daraus ein Transportauftrag mit reservierter Ware. Freie leere Wagen im Bahnhof werden zugeordnet; fehlen sie, zeigt die Transportübersicht den Wagenbedarf. Wagen aus Lindenau kommen mit der Übergabe beladen an. Der Spieler stellt zu, startet die Ladearbeiten und gibt beladene Wagen der Übergabe mit. Verladen wird nur zu den Verladezeiten; abends zugestellte Wagen warten bis zum Morgen. Bleibt Rundholz aus, steht die Säge (Rohstoffmangel); wird Schotter nicht abgeholt, läuft das Lager voll und das Werk stoppt.

Neben der angeforderten Übergabe aus Lindenau kann der Spieler Übergaben mit eigenen Loks selbst fahren: Er stellt den Zug aus abholbereiten oder leeren Wagen zusammen, fährt ihn als Zugfahrt mit eigener Zugnummer an die Streckengrenze und gibt ihn an den Nachbarbahnhof ab, der die Ladung bei Ankunft bucht. Dort stehen danach Lok und Wagen; leere Wagen werden mit wartender Ware beladen. Für die Rückfahrt wählt der Spieler die mitzunehmenden Wagen und meldet sie an; der Zug fährt nach der Streckenfahrzeit bis vor das Einfahrsignal ein und wird dort wieder vom Spieler übernommen. Die Nachbarbahnhöfe führen dadurch einen sichtbaren Bestand an abgestellten und bereitgestellten Wagen.

Bedienung: Klick auf ein Werk öffnet den Betriebsinspektor mit Lagerfüllständen, Rezepten, Zustand und Grund eines Stillstands, Arbeitszeiten, Bedarfen, Angeboten und erwarteten Lieferungen. **Aufträge → Transporte** listet offene und abgeschlossene Transporte mit Menge, Quelle, Ziel, Wagen, Fortschritt, Grund und Hindernis; ein Transport lässt sich abbrechen. **Betriebe** führt zu allen vier Standorten, **Wagen** zu den Ladearbeiten je Verband.

Später: Vergütung (#6), automatische Rangier- und Leerwagenplanung (#9), Betriebswachstum und weitere Betriebe als neue Datensätze.
