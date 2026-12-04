# Bahnhofstellwerke – lokaler Abnahmeentwurf

Die abgenommenen Bahnhofstellwerke sind im gemeinsamen Lab unter `/asset-lab.html?setup=signal-box` und in der lokalen Spielwelt eingebaut. Fw und Fo verwenden die große Form, Ai und Bw die kompakte. Die bereits eingebauten kleinen Blockstellenhäuser bleiben erhalten.

## Gestaltung und Vorbilder

Optische Referenz ist weiterhin das bestehende Stellwerksbild mit warmem Backstein, heller Ausfachung, dunklem Holz, plastischer Ziegeldeckung, Stein und zurückhaltendem Metall. Der Entwurf übersetzt die Materialwirkung in einen räumlichen Baukasten: gemauertes Untergeschoss, leicht vorkragender verputzter Fachwerkaufbau mit breiten Fenstern, Walmdach und seitliche Außentreppe mit Podest. Das Untergeschoss besitzt einen eigenen Eingang mit Steinstufen. Die obere Tür liegt am Treppenpodest.

Die langen Fassaden verwenden auf Nutzerwunsch einfaches Fachwerk aus senkrechten Pfosten und waagerechten Riegeln ohne Diagonalstreben. An den schmalen Stirnseiten bleiben die kurzen Streben erhalten.

Die [amtliche Denkmalwertbeschreibung zum Stellwerk Hemer, Hauptstraße](https://geoportal.iserlohn.de/geoportal_zus_data/DenkmalHemer_Daten/all_pdf/21.pdf) nennt ein Baujahr 1912, einen hohen Ziegelsockel, Fachwerk im Stellwerksgeschoss, Ziegeldeckung und Dachüberstand. Sie erläutert die unterschiedliche Nutzung von Unter- und Obergeschoss. Das belegt die zeitgenössische Material- und Funktionskombination; das konkrete Hemeraner Gebäude wird nicht nachgebaut und sein Giebeldach nicht als Beleg unseres Walmdachs ausgegeben.

[Röll, Enzyklopädie des Eisenbahnwesens, Band 9, „Stellwerkhaus“, S. 175–176](https://libsysdigi.library.illinois.edu/oca/Books2008-06/enzyklopdiedes/enzyklopdiedes09rl/enzyklopdiedes09rl.pdf#page=197) ist ein ergänzender zeitgenössischer Funktionsvergleich zu Bedienraum, Zugänglichkeit und Aussicht. Die Sucherschließung beschreibt bei Abb. 168 einen erhöhten verglasten Aufbau und ein überstehendes Walmdach; der vollständige Scan konnte nicht geöffnet werden. Daraus werden keine exakten Abmessungen oder Details übernommen. Recherche: 03.12.2026.

Beide Entwurfsgrößen sind freie historisch orientierte Interpretationen, keine nachgewiesenen KPEV-Normalien. Fensterteilung, Treppenform, Farben, Maße, rückwärtige Öffnungen, Dachgeometrie und Beschriftung bleiben Spielannahmen. Fremde Fotos oder Zeichnungen werden nicht als Spieltexturen übernommen. Innenraum, Hebelbank und Personal werden nicht zusätzlich simuliert.

## Zwei Größen aus denselben Bauteilen

| Prüfmaß                     |          Groß |       Kompakt |
| --------------------------- | ------------: | ------------: |
| gemauerter Grundkörper      | 8,40 × 4,60 m | 6,40 × 4,60 m |
| oberer Aufbau               | 8,80 × 4,90 m | 6,80 × 4,90 m |
| Fußboden Bedienraum         |        3,00 m |        3,00 m |
| Traufe                      |        5,80 m |        5,80 m |
| First                       |        7,60 m |        7,60 m |
| Schornsteinabdeckung        |        8,25 m |        8,25 m |
| Dachaußenmaß                | 9,50 × 5,60 m | 7,50 × 5,60 m |
| Fensterfelder je Längsseite |             4 |             3 |

Fw/Fo verwenden die große Form, Ai/Bw die kompakte. Alle vier Häuser stehen längs zum Gleis. Gegenüber den Stellwerksbezugspunkten rücken Fw/Fo um 1,20 m, Ai um 2,40 m und Bw um 4 m nach Norden zum Gleis. Gebäudeauslass, Nameplate, Auswahl und Klickgrenze verwenden dieselbe grafische Platzierung. Die Netzwerk- und Simulationsdaten ändern sich dadurch nicht. Die Außentreppe liegt außerhalb dieser Gebäudeflächen und benötigt zusätzlichen freien Raum. Ihr rund 1 m breiter Lauf besitzt 18 Auftritte, ein 1,20 × 1,20 m Podest, zwei Holzwangen, Stützen, Handläufe und Zwischenpfosten. Das Podest endet auf Höhe der oberen Tür. Die Anordnung hält Gleise, Signale, Drahtzugführung und Zugänge frei; die Platzierung wird in der lokalen Spielwelt sichtbar geprüft.

## Gemeinsame Definitionen und Anker

Der Elternanker `signal-box` trägt Fundamentsockel, Untergeschoss, Obergeschoss, Geschossband, jede Fassadenöffnung, Fachwerkrahmen, untere Eingangsstufen, Außentreppe, Dachdeckung, First/Grate, Schornstein und Entwässerung mit stabilen Kennungen. Mauerwerksringe, Öffnungen und Steinstufen sind dieselben Gebäudekomponenten wie bei den Blockstellenhäusern. Die Ziegeldachflächen und Anschlüsse wurden in gemeinsame Dachbauteile überführt; die bisherigen Blockstellen-Dachprofile bleiben dabei erhalten.

Die Walmdächer verwenden kürzere Stirnwalme und einen längeren First als die kleine steile Blockstellenhausform. Dachdeckung, First/Grate, Schornstein und Dachrinnen werden aus den jeweiligen metrischen Profilen berechnet. Texturen, Materialmaßstab, Licht und die Projektion `x / y − 0,55 × z` bleiben gemeinsam. Gedreht wird in der horizontalen Ebene; Wände und Treppe bleiben aufrecht. Es gibt keine gedrehte Gesamtillustration als Modell und keinen eingebrannten Bodenschatten.

Wichtige lokale Anker:

- `ground`: Gelände-/Aufstellpunkt in der Gebäudemitte.
- `upperDoor`: obere Tür am seitlichen Podest, z = 3,00 m.
- `lowerDoor`: unterer Eingang mit Steinstufen, z = 0,40 m.
- `wireOutlet`: vorbereiteter Drahtzuganschluss an der rückwärtigen Sockelkante.
- `selection`: Auswahlbezug z = 3,00 m.
- Treppenbauteil: `landing`, `foot` und `handrail`.
- Dachbauteil: `ridge` und `eave`.

Der Katalog enthält beide vollständigen Größen und die Baugruppen Baukörper, Dach und Außentreppe separat auf ihrer Montagehöhe. Lab und Spiel verwenden dieselben Modelldefinitionen und Zeichenfunktionen. Statische Lab-Ansichten werden mit 64 px/m zwischengespeichert und beim Schwenken/Zoomen wiederverwendet; Änderungen an Größe oder Winkel invalidieren nur das betroffene Objekt. Vorhandene diffuse WebP-Materialkacheln werden geteilt und besitzen prozedurale Farbersatzflächen. Neue Bilddateien sind nicht erforderlich.

## Aufstellung zur Abnahme

- SW01: großes Stellwerk, 0°.
- SW02: kompaktes Stellwerk, 20°.
- SW03: großes Stellwerk in Gegenrichtung, 200°.
- S01: bisheriges Stellwerk als verbindliche optische Referenz bei gleichem Maßstab und Zoom.
- T01: vorhandene T3 am gemeinsamen Testgleis zum Größenvergleich.

Über die Suche lassen sich die Einzelgruppen ergänzen. Größe zum Gleis, Bodenanschluss, Treppenpodest, Verdeckung, Fachwerk, Fenster und Gegenrichtungen sind visuell vor einer Freigabe zu prüfen. Die Aufstellung hat einen eigenen lokalen Speicher und verändert keine Spielstände. Die nächsten Gebäudetypen bleiben Sägewerk und Schotterwerk.

## Einbau und Bedienung

Die Spielwelt verwendet je Gebäude eine statische Ansicht aus der gemeinsamen räumlichen Geometrie, zwischengespeichert mit 64 px/m. Zoom und Kameraschwenk erzeugen die Häuser nicht neu. Die bisherigen Gesamtbilder werden für die vier Bahnhofstellwerke nicht mehr gezeichnet; die alte Stellwerksgrafik bleibt als Stilreferenz im Lab verfügbar.

Auswahlfläche und Auswahlrahmen folgen den projizierten Bauteilgrenzen einschließlich Außentreppe. Kamera-Sprung und Namensbeschriftung nutzen dieselbe Aufstellung. Der sichtbare Drahtzugbeginn liegt am Baukastenanker `wireOutlet`. Der Klick auf das Gebäude öffnet weiterhin das zugehörige Stellwerk; Zuständigkeiten, Hebel, Reservierungen und Betriebsregeln bleiben unverändert. Die Blockstellen und Bahnhofstellwerke teilen sich dafür dieselbe Darstellungsschnittstelle.

Lokal wurden Fw, Fo, Ai und Bw in der Spielwelt bis zur Detailansicht visuell geprüft: Größen, Treppen, Auswahlrahmen und Abstand zu Gleisen und Signalen. Bei Bw wurde zusätzlich das Öffnen des zugehörigen Stellwerks durch Gebäudeklick geprüft. Die Browserkonsole zeigte dabei keine Fehler. Automatisierte Prüfungen und Veröffentlichung stehen noch aus.
