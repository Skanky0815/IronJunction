# Kleines Blockstellenhaus – lokaler Abnahmeentwurf

Beide Bauformen sind im gemeinsamen Testgleis unter `/asset-lab.html?setup=block-post` und an den beiden Blockstellen der lokalen Spielwelt eingebaut. Die Hausgestaltung mit je einer unteren Tür und Steintreppe ist abgenommen; die Platzierung in der Spielwelt wird zunächst lokal gezeigt.

## Vorlagen und gestalterische Umsetzung

Die vom Nutzer gewählten Fotos sind die maßgebenden Bauformvorlagen:

- [Vorlage A auf eisenbahn-sh.de](https://eisenbahn-sh.de/_data/i/upload/2023/05/12/20230512205032-f865a0c5-me.jpg): Das Schild nennt „Blockstelle Lieth“. Sichtbar sind ein schmaler zweigeschossiger Backsteinbau, flaches Satteldach mit Überstand, erhöhte Bedienraumfenster, Segmentbogenstürze, ein Geschossband und kleine Türen im Untergeschoss.
- [Vorlage B auf eisenbahn-sh.de](https://eisenbahn-sh.de/_data/i/upload/2023/04/30/20230430082728-7b1bd8db-me.jpg): zweigeschossiger Backsteinbau mit steilem Dach, hohem Schornstein und einem erhöhten Umgang auf Konsolen. Name, Aufnahmedatum und genaue Dachausbildung sind aus dieser Ansicht nicht sicher bestimmt.

Beide Fotos wurden im Browser visuell betrachtet. Ihre Upload-Pfade belegen kein Aufnahme- oder Baujahr. Das erste Schild erlaubt die Zuordnung zu Lieth; eine Zuordnung der zweiten Aufnahme wird nicht geraten. Die Fotos dienen als Bauformreferenz, nicht als Nachweis eines unveränderten Bauzustands von 1900–1920 oder einer konkreten preußischen Normalie. Keine fremden Bilddateien werden ins Repository übernommen.

Bauform A interpretiert die erste Vorlage mit flachem Satteldach. Bauform B erhält eine steile Walmdachgruppe und einen kurzen L-förmigen Umgang mit filigranem Metallgeländer und Konsolen: von der oberen Seitentür um die nächste Hausecke bis zu einem kurzen Abschnitt an der angrenzenden Wand. Beide Bauformen besitzen auf Nutzerwunsch genau eine Tür im Untergeschoss, gleisseitig links, mit einer zweistufigen Steintreppe. Die übrigen unteren Öffnungen sind Fenster. Der unsichtbare Zugang zur oberen Etage wird nicht als vermessene Innenraumrekonstruktion ausgegeben. Die Rückseiten, die vereinfachte Anordnung der Untergeschoss-Öffnungen, Dachdetails und Galerieanschlüsse sind eigene konstruktive Ergänzungen. Auffällige jüngere Schaltschränke, moderne Schranken, Kilometerzeichen und Fensteraustauschzustände der Fotos werden nicht übernommen.

Die Materialwirkung folgt weiterhin dem vorhandenen Stellwerksbild: warmer Ziegel, profilierte helle Holzrahmen, gedämpftes Metall, steinerner Sockel und gealterte Ziegeldeckung. Verwendet werden die vorhandenen WebP-Materialkacheln des Baukastens, ohne neue Gesamtillustration oder eingebrannten Bodenschatten. Fenster besitzen Laibung, Sprossen und vorspringende Bänke; Segmentbogenstürze, Geschossband, Deckreihen, First-/Gratabschluss, Schornstein und Entwässerung bleiben Geometrie.

## Prüfmaße und Projektion

Die Außenmaße sind bewusst gewählte Spielmaße, keine aus den Fotos vermessenen Werte:

| Maß                  |     Bauform A |     Bauform B |
| -------------------- | ------------: | ------------: |
| Grundkörper          | 3,80 × 3,60 m | 3,80 × 3,60 m |
| unterer Fußboden     |        0,30 m |        0,30 m |
| oberer Fußboden      |        3,00 m |        3,00 m |
| Traufe               |        6,00 m |        6,00 m |
| First                |        6,75 m |        8,50 m |
| Schornsteinabdeckung |        7,40 m |        9,15 m |
| Dachaußenmaß         | 4,44 × 4,10 m | 4,44 × 4,10 m |

Die Projektion ist unverändert `x / y − 0,55 × z`. Gedreht wird im Grundriss; Wände bleiben aufrecht. Beleuchtung und Texturmaßstab kommen aus der gemeinsamen Darstellung. Das weiße Schild ist ein eigenes Bauteil mit kameraseitig lesbarer Schrift auf Vorder- beziehungsweise Rückseite. „Bk“ bleibt die bestehende Spielabkürzung, kein Nachweis einer Beschriftungsregel von 1920. Bei genau seitlicher Ansicht liegt die Schildfläche geometrisch auf Kante; die Lab-Kennung bleibt unabhängig davon verfügbar.

## Bauteile, Anker und Wiederverwendung

Gemeinsamer Elternanker ist `block-post`. Fundamentsockel, Untergeschoss, Obergeschoss, Geschossband, Gesims und Eingangsstufen sind getrennt. Fenster, Türen und Schilder haben stabile Einzelkennungen. Dachbasis, Giebel, Deckung, First/Grate, Schornstein, Entwässerung und die beiden Umgangabschnitte sind eigene Teile. Mauerwerksringe und Öffnungsbauteile sind wiederverwendbare Gebäudekomponenten.

Die Steintreppe ist ein Kindbauteil der unteren Eingangstür. Beide teilen deshalb Position und Drehung; die Treppe kann auch in der Gegenrichtung nicht vor einer anderen Öffnung stehen. Zwei Steigungen von je 0,15 m führen ohne Höhenversatz zur 0,30 m hohen Türschwelle. Die Treppe ist 1 m breit und 0,65 m tief; Schwellen- und Treppenfußanker liegen am Türbauteil. Die obere Seitentür von Bauform B führt weiterhin auf den Umgang.

| Anker am Grundkörper |     x |     y |    z | Verwendung                         |
| -------------------- | ----: | ----: | ---: | ---------------------------------- |
| ground               |     0 |     0 |    0 | Aufstellpunkt                      |
| entrance             | −0,82 |  2,03 | 0,30 | Zugang unten                       |
| wireOutlet           |     0 | −1,94 | 0,18 | Vorbereiteter Drahtzuganschluss    |
| selection            |     0 |     0 | 3,90 | Vorgesehener Auswahlbezug          |
| upperFloor           |     0 |     0 | 3,00 | Obergeschoss                       |
| gallery              | −1,92 |     0 | 3,04 | Anschluss Umgang an der oberen Tür |

Dach und Schornstein liefern eigene First-, Trauf- und Austrittsanker. Der Umgang besitzt zusätzlich Boden-/Handlauf-, Tür- und Eckanker. Er beginnt 0,70 m hinter der Türmitte, führt an der Türwand entlang und reicht nach der Ecke nur bis lokal x = −0,65 m auf die angrenzende Wand. Die übrigen Fassaden bleiben frei. Beide freien Enden sind durch Geländer geschlossen; unter der oberen Tür und an der Ecke bleibt der Laufweg durchgehend. Anker folgen derselben Eltern- und Drehungskette wie die sichtbaren Bauteile. Die Dachmodule bleiben in der isolierten Vorschau auf ihrer Montagehöhe, der Umgang auf Höhe des Obergeschosses.

Der zentrale Katalog bietet beide vollständigen Bauformen, den gemeinsamen Baukörper ohne Dach, beide Dachgruppen und den Umgang einzeln an. Der Spieleinbau kann dieselben Definitionen und Zeichenfunktionen nutzen; es gibt keine separate Lab-Nachzeichnung. Das Lab hält statische Darstellungen beim Zoomen und Schwenken fest und invalidiert betroffene Objekte bei Winkel-/Bauartwechsel. Zwischenspeicherung erfolgt mit 64 px/m aus der räumlichen Geometrie. Die vorhandenen Cache-Zähler erfassen auch diese Gebäude. Der Speicher erzeugt kein neues Bildasset im Repository.

## Abnahmeaufstellung

- BP01: Bauform A, 20°.
- BP02: Bauform B, 20°.
- BP03: Bauform A, 200°.
- BP04: Bauform B, 200°.
- S01: bisheriges Stellwerk als direkte Stil-/Maßstabsreferenz.
- BP05: zweigeschossiger Baukörper ohne Dach, 20°.
- T01: vorhandene T3 am Testgleis als Größenvergleich.

Die Aufstellung verwendet denselben metrischen Maßstab und Zoom. Über die Objektsuche lassen sich die isolierten Dachgruppen und der Umgang ergänzen. Drehen, Verschieben, Entfernen und Nahansicht nutzen die gemeinsame Lab-Bedienung. Die Entwurfsaufstellung besitzt einen eigenen lokalen Speicherstand; Spielstände werden nicht verändert.

Im Spiel steht Bauform A bei Bkw/Westhafen längs zum Gleis, Bauform B bei Bk/Lindenau um 90° gedreht. Die Umgangsseite mit der oberen Tür von B zeigt zum Gleis. Beide Aufstellpunkte liegen fünf Meter gleiswärts vom bisherigen Stellwerksbezug. Seitlich versetzt steht Bkw acht Meter westlich, Bk acht Meter östlich davon, damit die Häuser die örtlichen Signalmaste auch in der Projektion freihalten. Netzwerk-/Simulationskoordinaten bleiben unverändert. Auswahlfläche, Auswahlrahmen, Kamera-Sprung, Namensschild und Drahtzugbeginn werden aus derselben Darstellungslage abgeleitet. Die Häuser werden beim Szenenaufbau erzeugt und mit 64 px/m zwischengespeichert; Zoom und Schwenken bauen sie nicht neu auf. Die vier Bahnhofstellwerke verwenden inzwischen ihren eigenen abgenommenen Backstein-/Fachwerkbaukasten; beide Gebäudefamilien teilen Auswahl-, Beschriftungs- und Kamera-Anbindung.

In der lokalen Spielwelt wurden beide Häuser in der Nahansicht mit Gleis-/Signalabstand, Steintreppe, gedrehter Umgangsseite, Auswahlrahmen und Kamera-Sprung gesichtet. Das Anklicken der gedrehten Gebäudegrafik öffnet die Bedienung der richtigen Blockstelle.

Lokal gesichtet wurden beide Bauformen bei 20° und 200°, die seitlichen Ansichten der Umgangsvariante bei 90° und 270°, deren obere Seitentür, der offene zweigeschossige Baukörper und der direkte Vergleich zum vorhandenen Stellwerk bei gleichem Maßstab und Zoom. Danach wurden die Objektpositionen und -winkel auf die Abnahmeaufstellung zurückgesetzt. Die Präsentationskamera darf davon unabhängig näher herangezoomt und verschoben bleiben.

## Ergänzende historische Recherche und Grenzen

[Victor von Röll, Enzyklopädie des Eisenbahnwesens, Band 9 (1921), „Stellwerkhaus“, S. 175–176](https://libsysdigi.library.illinois.edu/oca/Books2008-06/enzyklopdiedes/enzyklopdiedes09rl/enzyklopdiedes09rl.pdf#page=197) ist ein zeitgenössischer funktionaler Vergleich zu Bedienraum, Zugänglichkeit von Hebel-/Blockwerk und Aussicht. Die Sucherschließung war zugänglich, der vollständige Scan konnte nicht geöffnet werden. Daraus werden keine Maße für die beiden fotografischen Vorlagen übernommen.

[Landesarchiv Sachsen-Anhalt, Z 116-1, IX Nr. 29/2](https://recherche.landesarchiv.sachsen-anhalt.de/Query/detail.aspx?ID=304771) erschließt Hochbauzeichnungen der Strecke Dessau–Bitterfeld von 1889–1910. Die Zeichnungen wurden nicht eingesehen und dienen nur als weiterführender Recherchehinweis. Datierung und regionale Bauart der gewählten Fotos bleiben offen. Recherche: 03.12.2026.

Innenraum, Personal, Beleuchtungsbetrieb und Drahtzuganlage sind nicht Bestandteil dieses Grafikentwurfs. Der vorbereitete Drahtzuganker erzeugt keine neue betriebliche Funktion.
