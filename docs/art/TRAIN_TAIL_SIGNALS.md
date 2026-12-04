# Tageszeichen am Zugschluss

## Vorbild und Abgrenzung

Die [Eisenbahn-Signalordnung vom 24. Juni 1907, Signal 16](https://de.wikisource.org/wiki/Bekanntmachung,_betreffend_die_Eisenbahn-Signalordnung#Signal_16.) unterscheidet einzeln fahrende Lokomotiven/Triebwagen (16a) und andere Züge (16b). Tagsüber genügt bei der einzelnen Lok eine runde rote Scheibe mit weißem Rand an der Hinterwand. Andere Züge erhalten zusätzlich zwei nach vorn und hinten sichtbare viereckige rot-weiße Oberwagenscheiben. Der Quellentext ist als Transkription des Reichsgesetzblatts 1907, Seiten 387–388, zugänglich. Die ursprünglich gesuchte preußische Signalbuchseite bei RBD Breslau war bei dieser Recherche nicht abrufbar.

Die Spielausführung verwendet querrechteckige Tafeln mit roten Seitendreiecken und weißen oberen/unteren Feldern. Maße von 0,40 × 0,35 m, 24 mm gerenderte Blechdicke, rund 0,22 m hoher Steckhalter, 0,36 m Scheibendurchmesser und 25 mm weißer Scheibenrand sind eigene grafische Entwurfsmaße. Die Quelle belegt die Signalzusammensetzung und Farben, keine dieser Maßzahlen oder eine vermessene preußische Normalbauart. Gedämpftes Rot, gebrochenes Weiß und dunkles Metall folgen dem Stellwerksstil; keine reflektierende moderne Ausführung. Tafeln sind beidseitig bemalt, die Rückseite der runden Scheibe ist dunkel.

Nachtzeichen, Schlusslaternen sowie Sonderzug-/Falschfahrsignale sind hier nicht enthalten. Die vorhandenen Loklaternen werden dadurch nicht historisch neu bewertet.

## Gemeinsame Bauteile und Anker

Tafel, Steckhalter, runde Scheibe und Haken sind prozedurale Bauteile mit lokalen metrischen Ankern. Karte und gemeinsames Testgleis nutzen dieselben Teile. Die Modellfläche steht quer zur Fahrzeuglängsachse; es gibt keine zusätzliche bildschirmabhängige Drehung. Bei genau seitlicher Ansicht erscheint die Tafel deshalb sehr schmal.

G10 und Om übernehmen ihre vorhandenen Schlusszeichenhalter aus der Baugruppe, einschließlich Rahmenmittelpunkt und schmaler Wagentiefe. Abteilwagen berücksichtigen die gemeinsame Längenabbildung; beim Pw3 gelten dessen unterschiedliche Stirnseiten und Körperverjüngung. Der untere Scheibenhaken wird vom vorhandenen Pufferanker abgeleitet: 0,15 m hinter dem Pufferteller, rechts aus der Rückansicht. Diese Hakenableitung ist eine Spielannahme, kein separat vermessener Halter.

Für ältere Bildfahrzeuge und weitere noch nicht modularisierte Bauarten bleiben obere Halter und Scheibenhaken ausdrücklich vorläufige metrische Ersatzpunkte. Die Schlusszeichen werden nicht in Fahrzeugbilder eingebrannt. Lokomotiven einschließlich G8.1 erhalten in der aktuellen Spielausführung keine Schlusszeichen.

## Zuordnung und Zeichnung

Die Darstellung liest den Snapshot: Nur sichtbare Verbände in Betriebsart Zugfahrt mit mindestens einer Lok erhalten Schlusszeichen. Letztes Fahrzeug und physische Stirnseite folgen der geordneten Fahrzeugliste und der gespeicherten Fahrzeugausrichtung. Auf ausdrücklichen Nutzerwunsch werden Zeichen ausschließlich hinten am letzten Wagen dargestellt. Ist das letzte Fahrzeug eine Lok oder besteht der Verband nur aus einer Lok, erscheinen keine Zeichen. Diese Spielbegrenzung weicht bewusst von Signal 16a ab. Rangierverbände und abgetrennte Wagen ohne Lok erhalten ebenfalls keine Zugschlusssignale. Kuppeln, Teilen und Richtungswechsel brauchen dafür keine neuen Commands oder gespeicherten Felder.

Anker werden pro Bauart/Länge/Variante zwischengespeichert, die kleinen Zeichnungen über den vorhandenen Display-Pool wiederverwendet. Auf der Karte liegen hintere Anbauteile vor dem Fahrzeugaufbau in der Zeichenfolge, vordere danach. Das ist eine begrenzte 2D-Verdeckung; eine vollständige Tiefenprüfung zwischen sämtlichen Fahrzeugbauteilen ist Sache der kommenden 3D-Darstellung. Die kombinierte Modellprobe sortiert die gemeinsamen Bauteilflächen zusammen mit dem Wagen.

## Sichtprüfung und Tests

`/asset-lab.html?setup=tail-signals` zeigt Einzeltafel, runde Scheibe, beide G10-Stirnseiten, Om und Abteilwagen neben dem Stellwerk bei gleichem Maßstab. Pw3 ist zusätzlich über den zentralen Katalog auswählbar. Alle Stücke bleiben über die gemeinsame Auswahl dreh- und verschiebbar. Detailprüfung bei 64 px/m; bei Front- und Rückansicht bleibt das rot-weiße Tafelmuster erhalten.

Vitest prüft die Zuordnung nach Betriebsart, den tatsächlichen Richtungswechsel und das Teilen, beide Fahrzeugausrichtungen, vorhandene G10-Anker sowie den Ausschluss von Loks und abgestellten Wagen. Playwright prüft Auswahl und Drehung der Wagenprobe im gemeinsamen Katalog sowie die Anbindung der sichtbaren Schlusszeichen an Betriebsart und Zugende. Die Browserprüfung lädt den passenden G10-Ausgangszustand über das gemeinsame Szenariosystem und wartet keine Zugfahrt ab.
