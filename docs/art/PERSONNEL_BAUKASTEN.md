# Personalentwürfe im gemeinsamen Lab

Lokaler Entwurf auf `codex/personnel-lab`, mit allgemeiner Darstellung in der Spielwelt und vorbereiteten Prüfszenen, noch ohne automatische Tests oder Veröffentlichung. Die entworfene Bildtafel dient als Gestaltungsreferenz; ihre Pixel werden nicht in das Spiel übernommen. Die Darstellung liest den bestehenden Betriebszustand; keine neue Personalverwaltung und keine Änderung des Spielstandformats.

## Rollen und Maße

Rangierer und Lokführer tragen gedeckte blaue Arbeitskleidung mit dunkler Mütze und Stiefeln. Der Heizer erhält graugrünes Hemd, hochgeschlagene Ärmel, Hosenträger, dunkle Hose und eine Kohlenschaufel. Arbeitskleidung und Details sind gestalterische Annahmen um 1900–1920, keine belegte Rekonstruktion einer konkreten Dienstkleidungsordnung. Keine historischen Rangabzeichen werden behauptet.

Alle Figuren verwenden dieselbe metrische Grundkonstruktion, etwa 1,77 m in aufrechter Haltung. Der Heizer steht leicht gebeugt. Kopf, Mütze, Rumpf, Gliedmaßen, Hände, Stiefel und Zubehör sind getrennte Bauteile mit lokalen Fuß- und Handankern. Runde und verjüngte Querschnitte liefern die Form; es gibt keine Laufzeitbilder, eingebrannten Bodenschatten oder dauernde Animation.

## Einbaubeispiele

- G10: Beide Füße folgen dem vorhandenen hinteren rechten Rangierertritt, einschließlich der abgenommenen Wagentiefe. Die linke Hand hält eine vorgeschlagene Griffstange. Diese Griffstange wird zusammen mit der Figur dargestellt; die freigegebene Wagengeometrie bleibt erhalten.
- T3 und T11: Eigene Innenraumanker am Kabinenboden und an der Fensterbrüstung halten Füße und aufliegenden Arm im vorhandenen Führerhaus. Äußere Trittanker bleiben unverändert.
- Omk und Sml: Beide Varianten verwenden ihre vorhandenen Rangierertrittanker. Alle fünf Abteilwagen und der Pw3 verwenden die längen- und tiefenangepassten Personalanker ihrer Baukastenmodelle.
- G8.1: Lokführer und Heizer folgen den vorhandenen Personalankern im Führerstand. Der Lokführer lehnt zur offenen Seitenscheibe, der Heizer hält eine Schaufel in Richtung Kesselrückwand. Boden- und Fensterhöhen bleiben die des freigegebenen Lokmodells.
- Führerstandseinblick: Die zusätzliche Lab-Ansicht blendet Dach und nahe Seitenwand aus und beschneidet dieselbe Geometrie auf den Kabinenbereich. Sie ist eine ausdrücklich bezeichnete Prüfansicht, keine zweite Lokbauform.

Das vollständige Gespann bleibt zusätzlich sichtbar. Die Einzelrollen und Einbaubeispiele stehen unter `personnel:*` im zentralen Katalog. Die Aufstellung `?setup=personnel` zeigt auch das Stellwerk als gemeinsame Maßstabs- und Stilreferenz. Drehen und Verschieben verwenden dieselbe Lab-Bedienung wie alle anderen Objekte. Für Kleinteile reicht der gemeinsame Lab-Zoom jetzt bis 192 px/m; die Personalgeometrie wird beim Vergrößern nicht als niedrig aufgelöste Textur festgehalten.

## Aktuelle Grenze

Stehende Pose zur Abnahme, noch keine Lauf-, Rangierzeichen-, Schaufel- oder Fahranimation. Keine Belegungs-, Kollisions- oder Personallogik. Material- und Gesichtsdetails bleiben bewusst sparsam für die kleine Darstellung auf der Karte. Sichtprüfung in beiden Ausrichtungen und am Fahrzeug ergänzt Typprüfung und Lint; die regulären automatisierten Prüfungen folgen erst nach Abnahme.

## Darstellung in der Spielwelt

T3, T11 und G8.1 erhalten Lokführer und Heizer auch im normalen Spiel. Ein Rangierer wird nur angezeigt, wenn der Verband sichtbar, in der Betriebsart Rangieren und tatsächlich in Bewegung ist, vorne ein Wagen steht und dahinter eine Lok folgt. Das erste Fahrzeug der gerichteten Verbandsliste ist die Spitze. Sein `facing` bestimmt den örtlichen Endanker. Ein regulärer Richtungswechsel dreht diese Liste und die Fahrzeugorientierungen bereits um; die Darstellung erfindet keine zweite Fahrtrichtungslogik. Personen- und Gepäckwagen zählen ebenfalls als Wagen.

Unterstützt sind G10 mit und ohne Bremserhaus, Omk mit Bremserhaus oder Bühne, Sml mit und ohne Bremserhaus, alle fünf Abteilwagen und Pw3. Noch nicht ausgearbeitete Katalogplatzhalter erhalten keine frei erfundenen Tritte; ihr künftiges Baukastenmodell muss passende Anker liefern. Bei Stillstand, Zugfahrt und gezogenen Verbänden gibt es keinen mitfahrenden Rangierer. Eine pausierte Simulation friert die bereits bewegte Szene samt Figur ein.

Das Personal verwendet einen eigenen wiederverwendbaren Darstellungspool. Je Fahrzeug und Ende wird die Geometrie einmal aufgebaut und anschließend nur ein- oder ausgeblendet. Anhalten und erneutes Anfahren erzeugen keine neuen Figuren. Höchstens zwei Endvarianten und die Lokbesatzung bleiben je bestehendem Fahrzeug erhalten; beim Entfernen des Fahrzeugs werden auch die eigenen GPU-Geometriepuffer freigegeben. Anschließend ändern sich nur Fahrzeugpose und Drehung. Die Personaldarstellung übernimmt die bereits berechneten Fahrzeugpositionen der Fahrzeugdarstellung. Die beiden Trittanker werden gemeinsam je Bauart, Länge und Bremserhausvariante ermittelt; der Ankerspeicher ist auf 32 Einträge begrenzt. Lokpersonal der G8.1 folgt dem Loksegment, nicht der Mitte des Gesamtfahrzeugs mit Tender. Der gemeinsame GPU-Tiefenpuffer verdeckt die Figuren hinter Dach und Wänden. Keine ausgeschnittenen Kabinenwände auf der Karte. Körperausrichtung folgt der Trittseite, der Kopf blickt zum führenden Fahrzeugende.

## Lokale Spielprobe

`/?aufstellung=personal&kulisse=aus` und `/?aufstellung=personal-kurve&kulisse=aus` zeigen die T3 mit einem geschobenen Wagenverband. Über `personal-wagen=g10|omk|sml|c3|pw3` wird der Spitzenwagen gewählt; zusätzliche Personenwagen werden regulär gekauft. `personal-fahrt=gezogen|halt|zug` stellt die Gegenfälle ohne Rangierer bereit. Die Probe erzeugt eine kurze Fahrt mit regulären Commands und Simulationstakten und friert sie anschließend ein. Die Spielstandprüfung validiert den Zustand; alle übrigen Fahrzeuge bleiben im Bestand.

Die Entwicklungsadressen wählen lediglich die Aufstellung. Personal und Sichtbarkeitsregeln sind dieselben wie im normalen Spiel. Die neuen Fälle für Sichtbarkeit, Richtungswechsel und beide Trittanker aller Baukastenwagen liegen unter `tests/unit/personnel-rules.test.ts`; automatisierte Tests folgen nach Abnahme.

## Performanceprüfung

Die gezielten Prüfungen sichern 120 Ein-/Ausblendzyklen ohne erneuten Figurenaufbau, Wiederverwendung beider Endanker über 120 Abfragen sowie das Freigeben entfernter Darstellungsobjekte. Die bestehende Detailgeometrie und die Ankerpositionen bleiben erhalten. Es gibt keine zusätzliche Figurenanimation oder Framerateabhängigkeit. Diese Prüfungen belegen vermiedenen Wiederaufbau und begrenzte Zwischenspeicher, keine allgemeine FPS-Garantie für beliebig große Karten.

## Fahrgäste und Stationsvorsteher als Gestaltungsprobe

Die gemeinsame Lab-Aufstellung `?setup=station-people` zeigt sechs einzeln auswählbare Entwürfe und eine zusammengestellte Bahnhofsszene. R01: Reisender mit Anzug, Melone und Koffer; R02: Dame mit langem Kostümrock und breitem Hut; R03: Reisende mit Schürze und Kopftuch; R04: Arbeiter mit Weste und Schiebermütze; R05: Kind mit Matrosenanzug, kurzen Hosen und Strümpfen; R06: Stationsvorsteher mit dunklem Dienstrock, Schirmmütze und Taschenuhr. Die Szene verwendet dieselben Figuren und die bestehenden Baukastenteile für Empfangsgebäude, Bahnsteig, Bank, Laterne und Abteilwagen.

Die stehenden Figuren verwenden den gemeinsamen Gliedmaßenbaukasten und eigene Kleidung, Kopfbedeckungen und Gepäck. Ihre Körperhöhen liegen zwischen 1,18 m beim Kind und 1,80 m beim erwachsenen Reisenden, jeweils mit zusätzlicher Höhe der Kopfbedeckung. Fuß- und Handanker skalieren gemeinsam mit der Figur. In der Szene stehen die Füße auf der vorhandenen Bahnsteigoberfläche bei 0,38 m. Keine neue Fahrgastverwaltung, Animation, Personenkollision oder Änderung des Spielstands; Die automatische Platzierung verwendet die unten beschriebenen gemeinsamen Warte- und Sitzanker. Die Lab-Darstellung behält die Geometrie beim Verschieben bei und zeichnet keine Bodenschatten.

Gestaltungsreferenzen:

- [Salzburg Museum, Mode um 1910](https://archiv.salzburgmuseum.at/archiv/nontypo3_websites/archiv.salzburgmuseum.at/sonderausstellungen/mode1910.html): Kostüme, lange Röcke und große Damenhüte. Die Entwürfe orientieren sich überwiegend an der Vorkriegszeit um 1910 und bilden nicht sämtliche Moden von 1900 bis 1920 zugleich ab.
- [Deutsches Historisches Museum, Litewka eines Mitarbeiters der Königlich-Preußischen Staatsbahnen, vor 1918](https://www.dhm.de/archiv/sammlungen/alltag2/textilien/verkehrswesen.html): dunkler preußischer Dienstrock, Stehkragen und Eisenbahnkennung. Die Probe behauptet keine exakte Rangstufe oder vollständig belegte Uniform des örtlichen Stationsvorstehers. Bandfarbe, Knöpfe und vereinfachte Mützenplakette sind gestalterische Annahmen.

Die Fotografien und Sammlungsbeschreibungen dienen nur als Referenz. Es werden keine Fremdbilder als Spieltexturen oder Figuren übernommen. Typprüfung, Lint und Sichtprüfung begleiten den Entwurf; automatische Tests und Veröffentlichung folgen erst nach Abnahme.

### Gepäckvarianten und segmentgebundene Warteplätze

Die fünf Reisendentypen besitzen zusätzlich Varianten ohne Gepäck. Kleidung, Körper und Standanker bleiben identisch; beim Stationsvorsteher gehört die Taschenuhr zur Dienstpose und bleibt erhalten. Der Katalog führt beide Varianten, die Aufstellung zeigt die gepäcklosen Figuren als L01–L05.

Reguläre, ebene 10-m-Bahnsteigsegmente liefern je acht lokale `waiting:*`-Anker auf 0,38 m Höhe. Zwei Reihen lassen einen Mittelgang, einen querenden Zugang in der Segmentmitte und Abstand zu den Außenkanten frei. Rampen, abgesenkte Zugänge und Überwege erhalten keine Warteplätze. Der Platzplaner berücksichtigt Drehung und Höhenversatz und sperrt Plätze im gepufferten Grundriss von Bänken, Hütten, Laternen und Überwegen. Die Musteraufstellung reserviert zusätzlich den Standplatz des Stationsvorstehers.

Die belegten Plätze werden aus einer vorgegebenen Anzahl und Besuchskennung reproduzierbar ausgewählt. Die Kennung bestimmt Rangfolge, Reisendentyp, Gepäck und kleine Unterschiede der Blickrichtung; es gibt kein `Math.random`, keine Zeitabhängigkeit und kein erneutes Würfeln beim Zeichnen. Bei steigender Anzahl bleiben bereits belegte Plätze und Figuren erhalten. Die Figurenanzahl ist auf die tatsächlich freien Plätze begrenzt. Die vorhandene Simulation führt noch keine eigenständige Wartemenge am Bahnsteig; diese Probe verändert sie nicht und behauptet keinen bereits angeschlossenen Ein- oder Ausstiegsvorgang.

Die zusätzliche Auswahl im gemeinsamen Lab zeigt leer, sechs Wartende, volle Belegung, eine andere Besuchskennung sowie markierte Plätze. Grün markiert freie, ocker belegte Plätze. Das ist eine Prüfansicht, keine Markierung im laufenden Spiel. Die Invarianten sind für den späteren Testlauf in `tests/unit/platform-waiting-slots.test.ts` vorbereitet; Die Tests verwenden dieselben deterministischen Warteanker wie die Darstellung.

### Farbvarianten

Für jeden Reisendentyp gibt es fünf gedeckte Farbsätze: Original, Sand/Braun, Oliv/Grau, Bordeaux/Braun und Blaugrau; jeweils mit und ohne Gepäck. Jacke beziehungsweise Kostüm, Hose beziehungsweise Rock und ausgewählte Hutdetails wechseln gemeinsam. Haut, Gepäck, Schuhe und Metallteile werden nicht pauschal übertönt. Der Stationsvorsteher behält seine Dienstuniform. Diese Farbwahl ist eine gestalterische Spielvariation, keine zusätzliche historische Behauptung über konkrete Uniformfarben.

Die unkolorierte Grundkonstruktion wird je Typ und Gepäckzustand einmal aufgebaut und metrisch skaliert gespeichert, maximal zwölf Einträge. Farbvarianten teilen sich dieselben Formkoordinaten; geändert werden die Flächenfarben. Bei gleicher Personenzahl bleiben Flächenzahl, Anker und geometrischer Detailgrad gleich, und die GPU erhält dieselben Attributgrößen. Eine größere Farbauswahl im Katalog platziert keine zusätzlichen Figuren. Die Besuchskennung mischt auch die Farbsätze reproduzierbar. Dies vermeidet unnötigen Konstruktionsaufwand; tatsächliche Bildraten auf verschiedenen Geräten sind damit nicht vermessen.

## Sitzende Fahrgäste als Gestaltungsprobe

`?setup=seated-people` ergänzt den gemeinsamen Lab-Katalog um sitzende Reisendentypen in den vorhandenen fünf Farbsätzen. Der Körper erhält eine eigene Sitzpose: waagerechte Oberschenkel, hängende Unterschenkel, Hände auf dem Schoß und gekürzte Jackensäume. Röcke besitzen eine durchgehende gebeugte Form über Hüfte, Knie und Unterschenkel; Schürzen folgen derselben Haltung. Schuhe, Kleidung, Hüte, Haut und Farbzuordnung stammen aus dem gemeinsamen Figurenbaukasten. Das Kind behält kurze Hosen und Strümpfe; seine Füße reichen bei derselben Sitzhöhe nicht bis zum Boden.

Die bestehende Bahnsteigbank liefert drei Sitzanker. Ihr Höhenanker entspricht nun der tatsächlichen Oberkante der unveränderten Holzlatten bei 0,475 m. Die Sitzfigur verwendet den Sitzkontakt als örtlichen Nullpunkt; Erwachsene beziehen die Fußhöhe aus der Höhe des jeweiligen Sitzes über dem Boden. Auf dem Bahnsteig addiert sich dessen vorhandener Höhenversatz; im Wagen liegt der Boden weiterhin bei 1,3 m. Sitzmodelle werden nach Typ und Sitzhöhe begrenzt zwischengespeichert, Farben verändern die Grundkonstruktion nicht.

Der Wagen erhält zunächst ausschließlich in der Probe Holzbänke in zwei Abteilen, mit gegenüberliegenden Sitzen und jeweils drei Plätzen nebeneinander. Sitzanker und Bänke verwenden dieselbe Wagenlängenabbildung; die Quermaße passen zur freigegebenen Aufbautiefe. B01 zeigt zwei Reisende auf der Bank, B02 eine Familie, C01 die Wagenprobe mit statisch entferntem Dach und einer Seitenwand, C02 denselben Wagen geschlossen. Die ausgeblendeten Teile sind eine bezeichnete Prüfansicht, keine kameraseitige Rückflächenauswahl und keine neue Wagenvariante im Spiel. Die normalen Fenster sind transparent, die Abortfenster bleiben matt. Fensteröffnungen, Pfosten, Rahmen und Scheibenmaße bleiben unverändert. Das Stellwerk steht als gemeinsame Maßstabs- und Stilreferenz daneben.

Die Einbindung bleibt rein darstellend; keine neue individuelle Fahrgastverwaltung oder Änderung des Spielstands. Die Sitzanker, Fußhöhen und Längenabbildung sind für die anschließende Absicherung in `tests/unit/station-seated.test.ts` vorbereitet.

### Lockerere Wartehaltung

Die festen Warteanker liefern zusätzlich mehrere örtliche Standpositionen mit bis zu 0,45 m Längsversatz und 0,15 m Querversatz. Kandidaten werden bereits beim Aufbau gegen die gepufferten Möbel- und Überwegflächen geprüft. Die Besuchskennung wählt einen gültigen Versatz und eine deutlich stärker variierende Blickrichtung bis zum gelegentlichen Zurückschauen. Die Figuren bleiben beim Neuzeichnen am selben Ort. Die Standpunkte halten mindestens 0,8 m Abstand zur Mittellinie; die Wartezonen verlassen das Segment nicht. Benachbarte Wartezonen besitzen weiterhin ausreichend Abstand. Der Stationsvorsteher erhält in der Musteraufstellung zusätzlichen Abstand. Die abgenommenen Sitzmodelle und ihre Posen ändern sich dadurch nicht.

## Einbindung in die Spielwelt

`world-view-passengers.ts` verwendet dieselben Figuren-, Sitz- und Bahnsteiganker wie das Lab. Das Bahnsteiglayout folgt `stationPlatform(network)`, einschließlich gepufferter Möbel- und Überwegflächen. Der Stationsvorsteher erhält einen eigenen freigehaltenen Platz. Je Bank werden höchstens zwei Sitzplätze belegt. Farbwahl, Gepäck, Standversatz und Blickrichtung bleiben innerhalb eines Besuchs stabil. Bis zu 24 repräsentative Fahrgäste verteilen sich auf Wartende und Sitzende; während des Halts nimmt die sichtbare Wartemenge in vier Stufen ab. Dies ist eine aus den vorhandenen Dienstphasen abgeleitete Illustration, keine simulierte Personenanzahl oder Laufanimation.

Alle fünf Abteilwagenlackierungen verwenden dieselben Innenbänke und Sitzanker. Die bestehende Ladungsquote bestimmt bis zu acht repräsentative Sitzende je Wagen. Leere Wagen zeigen keine Personen. Beide Fensterseiten erhalten Sitzplätze. Wagenposen werden einmal pro Zeichenlauf berechnet und für Fahrzeug, Innenraum und Personal gemeinsam verwendet; Gegenrichtung und Kurven drehen die metrischen Modelle ohne Spiegelung. Pw3 und Güterwagen erhalten keine sitzenden Reisenden.

Die normalen Scheiben ändern ausschließlich ihre Deckkraft; Maße und Lage bleiben wie zuvor. Hinter den Türscheiben entfällt der verdeckende obere Innenbelag innerhalb der bestehenden Öffnung, dessen oberer Abschluss bleibt bestehen. Abortscheiben bleiben vollständig matt. Innenräume werden vor den Fahrzeugmodellen eingereicht, damit der Tiefenpuffer Wände und Dach verdecken lässt und transparente Scheiben anschließend darüber blenden. Figurengeometrie bleibt in Display-Pools erhalten; bei entfernten Einträgen werden auch die GPU-Geometrien freigegeben. Die Besuchs- und Belegungskennung löst nur bei sichtbaren Änderungen einen Neuaufbau aus.

Die pausierte lokale Aufstellung `?aufstellung=fahrgaeste&kulisse=aus` zeigt den regulären Personenzug am Bahnsteig mit 12 Wartenden, vier Sitzenden auf Bänken, einem Stationsvorsteher und 16 Sitzenden in vier Abteilwagen. Die Darstellung ist auch im normalen Spiel aktiv. Die Aufstellung verändert keine gespeicherten Spielstände. Die bisherige Sichtprüfung deckt Startansicht und gedrehte Gegenseite ab; eine Gerätemessung der Bildrate ist nicht enthalten.

Nach Übernahme des erhöhten Gleisunterbaus zeichnet der gemeinsame GPU-Hub Fahrzeuginsassen und Lokpersonal auf `RAIL_LEVEL`, Bahnsteigfiguren einschließlich Banksitzenden auf `BED_TOP`. Die lokalen Sitz- und Fußanker bleiben unverändert. Der Lab-Fahrzeugdispatcher enthält sowohl Personal als auch den neu hinzugekommenen Pw.

## Absicherung und Laufzeitverhalten

Die Vitest-Prüfungen liegen unter `tests/unit`: `personnel-rules` prüft die Betriebsart, die führende Wagenposition und die vorhandenen Rangierer-Anker einschließlich Pw/Pwg. `personnel-performance` sichert die Wiederverwendung der Ankerdefinitionen. `platform-waiting-slots`, `station-seated` und `station-passenger-plan` prüfen deterministische Platzierung, Sitzhöhen, beidseitige Wagenbelegung und die Grenzen der repräsentativen Wartemenge. `passenger-render-performance` führt 100 bewegte und gedrehte GPU-Zeichenläufe sowie Aus- und Wiedereinblendung aus; dabei bleibt es bei einem Aufbau für die Bahnhofspersonen und je einem für die vier Abteilwagen. `display-pool` prüft Wiederverwendung und Freigabe zurückgehaltener Einträge. `map-personnel` prüft Standort und Haltung des Rangierers sowie die Lokbesatzung je Fahrzeug und Zustand mit der Zeichenfunktion der Karte. Die wirkliche Anbindung an Karte und Lab prüfen die Browserfälle in `tests/e2e/personnel.spec.ts`; Fenster, matte Einzelscheiben und Dachabschlüsse sind im gemeinsamen Wagenmodelltest abgesichert.

Die Modelle erzeugen beim bloßen Fahren und Drehen keine neue Personengeometrie. Leere beziehungsweise außerhalb der Szene befindliche Wagen zeigen keine Fahrgäste, bereits gebaute Insassen werden beim Wiedereintritt wiederverwendet. Geometriewiederverwendung und begrenzte Figurenzahlen sind abgesichert; eine universelle Bildratenzusage für Mobilgeräte lässt sich daraus nicht ableiten.
