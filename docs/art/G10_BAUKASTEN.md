# G10 mit Bremserhaus: erster räumlicher Entwurf

Abnahmeaufstellung: `/asset-lab.html?setup=g10`. G01/G02 zeigen den Wagen mit Bremserhaus geschlossen/offen, P01/P02 dieselben Türzustände ohne Bremserhaus. F01 ist der lange Rahmen, F02 der kurze Rahmen. V01 bleibt die vorhandene Fahrzeuggrafik, S01 das verbindliche Stellwerk als Materialreferenz. Alle Objekte benutzen denselben metrischen Zoom.

Der Baukasten ist nach visueller Abnahme in die Spielwelt eingebunden. Beide G10-Varianten ersetzen dort ihre bisherigen Kartenbilder; andere Fahrzeuge behalten ihre vorhandene Darstellung. Die lokale, pausierte Aufstellung `/?fahrplan=aus&aufstellung=g10&kulisse=aus` zeigt T3, G10 mit Haus, G10 ohne Haus und einen umgekehrt stehenden G10. Sie benutzt die echte Karte, Simulation, Auswahl und Kupplungsbedienung. Vitest prüft Maße, Anker, Richtungen und das Wiederankuppeln nach dem Trennen. Playwright prüft Auswahl, Seitenansichten, Kupplungsbedienung und die kontextabhängige Animation im Lab.

Die zusätzliche Aufstellung `/asset-lab.html?setup=g10-side` zeigt dieselben Bauteile in echter orthografischer Seitenprojektion (X/−Z). Links steht die lange Bremserhausvariante, rechts die kurze Variante ohne Haus: S01/S02 geschlossen, S03/S04 offen, S05/S06 als Rahmen. Die Tiefe wird dort entlang Y sortiert; Materialien und Maße bleiben gleich. 180° wechselt die sichtbare Wagenseite. Die Kartenansicht behält ihre bisherige Höhenprojektion.

Wagendach, Dachnähte und Rinnen werden nach Wagenkasten und Beschriftung gezeichnet; das Bremserhausdach erhält die abschließende obere Ebene. Die Dächer sind damit unabhängig von der gemeinsamen Flächensortierung vor hervorstehenden Wanddetails geschützt.

## Vorbild und Abgrenzung

- [VVM: G10 mit langem Rahmen](https://vvm-museumsbahn.de/?id=vv-C321): 9.600 mm Länge über Puffer, 4.500 mm Achsstand, 15 t Ladegewicht. Der erhaltene Wagen stammt von 1922; der Verein beschreibt den langen Rahmen für ein Bremserhaus. Das heute fehlende Haus ist damit nicht aus diesem Museumszustand rekonstruierbar.
- [Almetalbahn: G10 Kassel](https://www.almetalbahn-online.de/?page_id=777): Verbandsbauart A2 ab 1910, 9.300 mm ohne Bremserhaus, 4.500 mm Achsstand, 7.920 × 2.690 mm Laderaum. Die beschriebenen Diagonalverstärkungen ab 1938 fehlen bewusst am Entwurf für 1910–1920. Auch dieses erhaltene Fahrzeug wurde 1922 gebaut.
- [NME: Herstellerkatalog 2019, gedruckte Seite 18](https://www.nme-online.de/pluginAppObj/pluginAppObj_551_01/NME-Flyer-2019-150dpi-einzel.pdf): bestätigt 9.600/9.300 mm und die hochgesetzte Bremserhausbauart. Die Daten wurden als Text ausgewertet, nicht als maßstäbliche Zeichnung vermessen.
- [BRAWA: Herstellerarchiv](https://www.brawa.de/fanwelt/online-museum/h0-museum/gueterwagen-h0): Artikel 48228, „Gm Verbandsbauart K.P.E.V., mit Bremserhaus“, als ergänzende Modellreferenz für die Epoche.

Das ist eine erkennbare Interpretation der A2-Familie und keine Vermessung einer bestimmten preußischen Wagennummer. Bremserhaus, Aufstiege, Lüfteranordnung, Raddurchmesser, Beschläge und Anschriften bleiben gestalterische Annahmen. Die Nummer ist fiktiv; eine historisch belegte Beschriftungszeichnung liegt nicht vor. Die weiße Adlerplakette ist auf Wunsch entfernt; die übrigen Anschriften bleiben. Eine spätere Adlertextur braucht eine geeignete, rechtlich nutzbare Vorlage und eine eigene Grafikabnahme. Für die jüngste Ausarbeitung dienen die zwei vom Nutzer bereitgestellten Modellfotos als visuelle Referenz: das erste für Bremserhaus, Rahmen und Leiter, das zweite für die rechteckige Adlerplakette. Die andere Wagenbauform, Fenster und Diagonalstreben des zweiten Fotos werden nicht auf den G10 übertragen. Zwei weitere vom Nutzer bereitgestellte Modellaufnahmen präzisieren die lange Griffstange vom Haus zum Rahmen, den Leiteranschluss und die senkrechte Bretterung der Kabinentür. Das erste dieser Fotos bleibt die Hauptvorlage; Werbeanschriften und abweichendes Hausdach der zweiten Aufnahme werden nicht übernommen. Die Kabinenfenster liegen in echten Wandöffnungen mit umlaufenden Rahmen. Keine Quellenfotos wurden in die Spielassets kopiert.

## Maßsystem und Bauteile

| Größe                              | Wert               | Grundlage                |
| ---------------------------------- | ------------------ | ------------------------ |
| Länge über Puffer                  | 9,60 m             | VVM / NME                |
| Achsstand                          | 4,50 m             | VVM / Almetalbahn        |
| Spurweite im Lab                   | 1,435 m            | gemeinsamer Spielmaßstab |
| Wagenkasten außen                  | etwa 8,15 × 2,83 m | geometrische Annäherung  |
| Raddurchmesser                     | 1,00 m             | Entwurfsannahme          |
| Puffermitte über Schienenoberkante | 1,04 m             | Entwurfsannahme          |
| Abstand der Puffermitten           | 1,75 m             | Entwurfsannahme          |
| Ladebodenhöhe                      | 1,32 m             | Entwurfsannahme          |

Der Spielkatalog verwendet 9,30 m ohne und explizit 9,60 m mit Bremserhaus. Die eigene Startgruppe enthaelt beide Varianten. Weil Fahrzeuglaengen Teil der geprueften Flotte und der Halte-/Kupplungsgeometrie sind, wurde der Spielstand auf Version 46 angehoben; aeltere Staende werden ohne Migration abgewiesen. Unveraenderte Persistenzfixtures bleiben unangetastet.

Die lokale Längsachse ist X, quer zum Gleis Y, oben Z; Z=0 ist Schienenoberkante. Die Achsen liegen am kurzen Rahmen bei X=±2,25 m. Der verlängerte Rahmen verschiebt den Wagenkasten samt Achsgruppe um 0,15 m zum hauslosen Ende, damit die Pufferebenen weiterhin symmetrisch zum Fahrzeugmittelpunkt liegen. Die aufrechten Bauteile werden vor der gemeinsamen orthografischen Projektion `x, y−0,55z` um die Hochachse gedreht. Eine 180°-Richtung dreht die Konstruktion, nicht das fertige Bildschirmbild.

Rahmen, Endausrüstung, Radsätze, 16 Speichen je Rad, Spurkränze, Achslager, mehrlagige Blattfedern, Achshalter, Bremsklötze, Bremsgestänge, Boden, Wände, Türen, Dach und Bremserhaus sind getrennte Bauteile. Die Türvarianten verschieben dasselbe Türmodul um 1,87 m. Öffnung und Kisten liegen tatsächlich hinter der Wand. Die schmale hochgesetzte Kabine besitzt einen ausgesparten Dachanschluss, etwa 0,7 m Überstand über das Kastenende und je eine kurze Leiter mit Geländer auf beiden Seiten, die am Rahmen endet. Einzelne, nach innen versetzte Endtritte liegen fahrzeuglokal rechts; am Bremserhausende sind sie beidseitig vorhanden und längs auf den Leiteraufstieg ausgerichtet. Die Fußanker folgen dieser Lage. Der mittlere Türtritt liegt ebenfalls rechts und ist mit zwei Haltebügeln am Rahmen befestigt. Der Rahmen wächst am Bremserhausende um 0,30 m; die Bauform ohne Haus behält den kurzen Rahmen und ein durchgehendes Dach. Der Kastenabschluss wird bei der Bremserhausvariante vorgezogen, damit Haus, Leitern und Plattform vollständig innerhalb der 9,60 m liegen. Nur die hinteren Kastenfelder und das Wagendach werden verkürzt; Türmodul, Radsätze, Puffer und Kupplungen werden nicht pauschal skaliert. Diese Kastenlänge und die genaue Plattform-/Treppengeometrie sind gestalterische Annäherungen, keine bestätigten A2-Einzelmaße; die in Quellen genannte Laderaumlänge von 7,92 m ist für diese kompakte Kastenform noch nicht umgesetzt. Geschlossene Rückflächen hinter Planken und Türen sowie bogenförmige Stirnabschlüsse unter dem Dach verhindern Durchsicht durch Fugen.

## Anker

Die Wurzel `g10` führt `bufferFrontLeft/Right` bei X=+4,80 m, `bufferRearLeft/Right` bei X=−4,80 m, jeweils Y=±0,875 m und Z=1,04 m. `couplingFront/Rear` markieren die Zugvorrichtung bei X=±4,60 m und Z=1,03 m. Das ist von der Pufferebene ausdrücklich getrennt.

`wheel:-1:-1` bis `wheel:1:1` liegen lokal zur Achsgruppe bei X=±2,25 m, Y=±0,7175 m, Z=0. Beim langen Wagen liegt die Achsgruppe relativ zum Fahrzeugmittelpunkt 0,15 m weiter zum hauslosen Ende. Am kurzen Wagen liegen die Pufferebenen bei ±4,65 m und die Kupplungsanker bei ±4,45 m. `cargo` liegt auf dem Ladeboden; `doorLeft/Right` an den seitlichen Zugängen. Dies sind Grafikanker, noch keine neuen Simulations- oder Personalbefehle.

## Material und Grenzen

Die Darstellung verwendet bestehende WebP-Materialkacheln des Baukastens, rotbraunes Holz, gedämpftes Metall und warmgraue Dachpappe. Gemeinsames Licht, keine grünen/grauen Außenlinien und kein eingebrannter Bodenschatten. Bei fehlenden Texturen bleiben die geometrischen Grundfarben erhalten. Der Lab-Cache begrenzt die statische Darstellung auf 64 px/m und baut sie bei geänderter Richtung neu auf.

Die kurzen Gleisstücke unter den neuen Entwürfen sind reine Lab-Vergleichshilfen. Sie gehören nicht zum Fahrzeugmodell. Im Lab lassen sich Räder drehen sowie beide Schiebetüren öffnen und schließen. Die Tür verschiebt dasselbe Bauteil stufenlos bis 1,87 m, ohne Maßstabswechsel. Der Radwinkel folgt dem Prüfweg geteilt durch den Radius 0,50 m. Statische Geometrie und Türflächen werden getrennt mit 64 px/m zwischengespeichert, nur die Speichenlinien und Türpositionen werden aktualisiert. Der Wagen bleibt bei der Radprüfung stehen; dies ist keine Fahrtsimulation. Bremsen bleiben statisch. Kurvenüberhang, Radlauf im Fahrbetrieb, Fahrzeugverband, dynamische Verdeckung mit anderer Infrastruktur und Leistung bei vielen gleichzeitig fahrenden Wagen sind noch nicht freigegeben. Der gemeinsame Flächensortierer ist kein Tiefenpuffer; Nahansichten und extreme Drehungen bleiben Teil der weiteren Grafikabnahme.

## Anschlüsse und vorbereitete Trigger

Die vier oberen Anker `tailFrontLeft/Right` und `tailRearLeft/Right` sitzen auf eigenen Haltern an den oberen Kastenecken bei Z=3,46 m. Sie dienen später wahlweise Schlusslaternen oder Schildern. Die Lage folgt dem jeweiligen Kastenabschluss; Lampen und Schilder selbst sind hier noch nicht eingebaut.

`shunterFrontRight` und `shunterRearRight` liegen auf dem einzelnen rechten Endtritt bei Z=0,80 m. Rechts bedeutet fahrzeuglokal Y positiv; beide Anker bezeichnen die Fußposition. Die Hausvariante bietet zusätzlich `shunterFrontLeft` auf dem linken Bühnentritt. Ein Rangierer, seine Blickrichtung und seine Spiellogik sind noch nicht dargestellt.

`couplingTriggerFront/Rear` markieren die Pufferebenen, getrennt von den weiter innen liegenden Hakenankern `couplingFront/Rear`. Die Triggerdefinitionen liefern je eine nach außen gerichtete Achse und einen vorgeschlagenen Fangradius von 0,18 m. Sie sind reine Grafik-/Anschlussmetadaten und lösen noch kein Kuppelkommando im Worker aus. Eine spätere Integration muss Gegenrichtung, Höhe, Geschwindigkeit, bestehenden Zugverband und die vorhandenen Kuppelregeln prüfen. Die neue Kupplungsgeometrie trennt Zughaken, zwei gerundete Bügel, Spindel und Handgriff.

Im Lab macht die Option Anker und Maße die Schluss-/Rangiereranker als beschriftete Quadrate und die Kupplungstrigger als Kreise sichtbar. Der Kasten endet vor der Leiter; der Anschluss um das hochgesetzte Bremserhaus besitzt ausgesparte Stirnwand- und Dachflächen, damit keine Wand durch die Kabine läuft. Diese konstruktiven Einzelmaße bleiben ein Entwurf.

## Einbindung in die Spielwelt

`world-view-g10.ts` verwendet dieselben Bauteile, Materialdefinitionen und Bewegungsfunktionen wie das Lab. Position und Richtung kommen aus `vehiclePoses`, die Raeder aus dem bestaetigten Kilometerstand. Die Tuer oeffnet waehrend eines arbeitenden Ladungsauftrags im Stillstand und schliesst anschliessend; bei Fahrt ist sie geschlossen. Pause friert die Bewegung ein. Ankuppeln und Trennen bleiben Commands der vorhandenen Simulation, keine neuen automatischen Triggeraktionen.

Die Ausrichtung der starren Fahrzeuggeometrie wird auf ein Grad gerundet; am Radsatz entspricht ein halbes Grad etwa zwei Zentimetern seitlicher Abweichung. Pro Fahrzeug bleiben Grafik und Bewegung erhalten, Auswahl aendert nur die Sichtbarkeit des Rahmens. Die Spielwelt benutzt fuer diese Objekte wiederverwendete Vektorgeometrie ohne verschachtelte Rendertextur-Caches. Noch nicht freigegeben sind lange Kurvenfahrten mit vielen Wagen und die Leistung bei haeufigem Richtungswechsel. Die Boegen werden weiter als starre Wagen am Fahrzeugmittelpunkt dargestellt, nicht als getrennt gefuehrte Achsen.

Inspektor, Katalog und Handbuch verwenden fuer den G10 dieselbe echte Seitengeometrie mit denselben WebP-Materialquellen. Die Vorschau verwendet denselben Bereich wie die T3: 154 CSS-Pixel im Inspektor und 170 im Katalog, jeweils mit den gemeinsamen Innenabstaenden. Das Bild passt sich proportional ein. Sie wird mit Canvas 2D gezeichnet und erzeugt keinen zusaetzlichen WebGL-Renderer neben der Karte. Auswahl- und Cursorpruefung benutzen fuer G10 die projizierten Fahrzeugabmessungen einschliesslich Dach und Bremserhaus; Kupplungsverbindungen treffen die Hakenhoehe.

## Abgenommene Aufbautiefe

Omk und G10 verwenden gemeinsam `WAGON_ART_DEPTH = 0.85`. Außerhalb der Puffermitten bei ±0,875 m rücken die Bauteile quer zum Gleis nach innen; Länge, Höhe, Spurweite und Puffermitten bleiben erhalten. Türen, Anschriften, Anker, Auswahlgrenzen und Seitenbilder folgen derselben Abbildung. Die sichtbare Kastenbreite ist eine vom Nutzer abgenommene grafische Vereinfachung und die Vorgabe für künftig überarbeitete Wagen, keine Änderung von Simulationsmaßen. Im gemeinsamen Lab bleibt der Dreiervergleich mit ursprünglichem Baukasten, schmalerer Fassung und alten Bildgrafiken verfügbar.
