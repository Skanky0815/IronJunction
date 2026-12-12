# Grafikstil und gemeinsame Referenz

Das vorhandene modulare Stellwerk (`src/rendering/signal-box-model.ts`, Lab-Eintrag „Stellwerk“) ist die verbindliche optische Referenz für Gebäude, Infrastruktur und Ausstattung. Der gewünschte Eindruck ist eine sorgfältig ausgearbeitete historische Eisenbahnminiatur: warme, natürliche Materialien, plastische Details, weiches Tageslicht und zurückhaltende Gebrauchsspuren. Kein flächiger Cartoon- oder einfacher CAD-Stil. Die Referenz wird nicht auf die einfachere Darstellung neuer Objekte reduziert.

Die Stilreferenz betrifft Materialqualität, Licht, Perspektive und Detailgrad, nicht die Bauform. Ein Wärterhaus bleibt ein schlichtes Wärterhaus. Walmdach, Fachwerk oder Stellwerksproportionen werden nicht allein wegen der Referenz übernommen. Bei einer reinen Texturverbesserung bleiben Grundform und Architektur erhalten.

## Form, Material und Licht

- Dieselbe orthografische Kartenansicht und Höhenprojektion verwenden. Masten und Wände bleiben bei Drehung aufrecht. Ein kleineres Haus darf weniger groß, aber nicht wie aus einer anderen Grafikserie wirken.
- Warmes, leicht gealtertes Ziegelrot, mineralischer heller Putz, warmgrauer Stein, braunes Holz und dunkles gedämpftes Grün/Grau für Metall. Keine regelmäßigen Schachbrettfarben, harten schwarzen Konturen oder zufälligen starken Farbflecken.
- Dachdeckung braucht erkennbare Reihen, Überdeckung, First-/Gratabschluss und weiche Materialtiefe. Große glatte Dachflächen mit aufgemaltem Raster genügen nicht. Bei einer Dachpappendeckung treten feine mineralische Struktur und dezente Bahnüberlappungen an die Stelle von Dachziegeln; das Material folgt dem jeweiligen Gebäude.
- Fenster und Türen mit vertieften dunkleren Flächen, profilierten Rahmen und passenden Fensterbänken; keine aufgeklebten flachen Rechtecke. Sprossen, Fensterkreuz und Gardinen dürfen Textur auf der vertieften Scheibe sein (siehe „Geometrie sparsam bauen“).
- Holzplanken besitzen gerichtete Maserung und dezente Abnutzung. Stein zeigt feines mineralisches Korn, leichte Kantenabnutzung und maßstäbliche Fugen. Metall bekommt kontrollierte Rundungshelligkeit und sparsame Alterung. Dies gilt auch für Bänke, Lampen, Bahnsteigkanten und die übrige Ausstattung.
- Richtungslicht aus einer gemeinsamen Lichtseite ableiten, nicht je Objekt unterschiedlich malen. Kleine materialgebundene Kontaktschattierung ist zulässig; keine eingebrannten Bodenschatten. Glanz und Verschleiß bleiben zurückhaltend.

## Lokomotivanstrich

Alle Lokomotiven teilen den Anstrich aus `src/rendering/loco-paint.ts`: Kessel und Aufbau `#39352A`, Fahrwerk und Rahmen `#66332B`, Rauchkammer, Dach und alle übrigen schwarzen Teile `#0E0E10`. Hellere und dunklere Abstufungen werden dort abgeleitet. Neue Loks übernehmen diese Werte über ihre Spec, statt eigene Farbtöne einzutragen.

Die runde K.P.E.V.-Lokplakette an Führerhaus und Tender folgt der Fotovorlage mit dunklem Grund, Messingrand, gekröntem Adler und gebogener Schrift. Karte und Porträt teilen die Masken in `lettering/ownership/locomotive.ts`. Die Gravur ist für die kleine Darstellung vereinfacht.

## Türschilder an Reisezugwagen

CC, ABC4 und AB4 tragen pro Seite zwei Schilder unter den Klassenziffern, jeweils auf der zweiten Abteiltür vom Wagenende aus. Abortfenster zählen nicht als Türen. Beim Pw3 sitzt das Schild auf der Schiebetür, bei Pw4 und Pw4ü auf beiden Schiebetüren jeder Seite. Die Zeichen folgen beim Öffnen dem jeweiligen Türblatt.

## Güterwagen der Länderbahnen

Der Anstrich folgt Eigentumsverwaltung, Bauart und Anstrichzeitraum. Ein Wagen behält seine Farben auf fremden Karten und bei einem Wechsel der Oberfläche. Die Szenarioregion bestimmt die Bedienfarben. Für Falkenried um 1920 gilt für gewöhnliche Verbandswagen aller fünf Verwaltungen Rotbraun mit heller Schrift und dunklem Fahrwerk. Bestehende Abstufungen für Holz, Metall und Alterung bleiben erhalten.

| Verwaltung            | Frühere Anstriche vor der Vereinheitlichung um 1910                              |
| --------------------- | -------------------------------------------------------------------------------- |
| Preußen               | Rotbraun als Ausgangspunkt für gewöhnliche Güterwagen                            |
| Sachsen               | Grau mit gelber Schrift, auch graue Langträgerseiten und Pufferbohlen            |
| Bayern                | Grün für belegte ältere Bauarten, etwa gedeckte G-Wagen                          |
| Württemberg und Baden | Historische Altanstriche je Bauart belegen, keine Ableitung aus den Wappenfarben |

Altanstriche nur für zeitlich passende Bauarten verwenden. Kühl-, Privat- und Sonderwagen sowie Reisezugwagen gesondert beurteilen. Quellen und Abgrenzung stehen in [HISTORICAL_REFERENCE.md](../HISTORICAL_REFERENCE.md#anstriche-und-eigentumszeichen-an-güterwagen).

Das Eigentumszeichen sitzt an beiden festen Seitenwänden mittig über dem Anschriftenblock aus Direktion, Nummer und Gattung. Beim Pwg sitzen Zeichen und Anschrift gemeinsam auf der beweglichen Schiebetür. Flachwagen behalten ihre eigenen Anker an Bordwand oder Langträger. Türen, Beschläge und Anschriften bleiben frei. Der Schriftatlas enthält eine Maske pro Druckfarbe. Seitenportraits und Testgleis verwenden dieselben Zeichenpfade, Seitenverhältnisse und metrischen Anker. Die Wappen der Bedienoberfläche sind davon unabhängig.

## Modularität und Performance

Der Stil ist unabhängig von der Bauweise. Wände, Dach, Fenster, Türen, Entwässerung und andere Ausstattung bleiben echte Bauteile mit lokalen metrischen Ankern und stabilen Kennungen. Materialbilder werden auf diese Geometrie gelegt und gemeinsam wiederverwendet; ein einziges gedrehtes Gesamtbild ersetzt den Baukasten nicht. Spiel und Testgleis verwenden dieselben Definitionen.

Materialkacheln sind diffuse WebP-Flächen mit prozeduralen Grundfarben als Ersatz, Repeat und Mipmaps. Für eine 2-m-Kachel reichen 128 × 128 Laufzeitpixel, entsprechend 64 px/m. Materialauflösung und Schatten dürfen nicht mit dem Zoom wachsen. Statische Objekte werden beim Aufbau erzeugt und bei Zustandsänderung gezielt aktualisiert.

## Geometrie sparsam bauen

Jede Fläche kostet GPU-Speicher, egal ob man sie sieht. Detail entsteht durch Material und Licht, Körper nur dort, wo Relief bei stärkstem Zoom (64 px/m) sichtbar ist.

- **Wand als Fläche:** Eine Wand gleichen Materials ist ein Körper und wird nur an Öffnungen, Sockel, Gesims oder Materialwechsel geteilt. Keine Raster aus Streifen, Feldern oder Einzelsteinen; Materialbilder liegen in Weltkoordinaten, Zerschneiden ändert am Bild nichts.
- **Material statt Einzelteile:** Mauerwerk, Fugen, Sturz- und Bogenziegel, Bretter, Schindeln und Ziegelreihen sind Textur auf einem Körper, keine einzelnen Quader.
- **Teile ansetzen:** Türen, Fensterrahmen, Fensterbänke, Gesimse, Erker, Gauben, Läden, Blumenkästen und Schilder sind eigene Bauteile mit Anker auf der Wand. Ein Erker oder Vorbau ist ein eigener Wandkörper, keine Treppe aus Streifen.
- **Kleinteile flach:** Was weniger als etwa 3 cm vorsteht oder schmaler als etwa 3 cm ist (Sprossen, Fensterkreuz, Gardinen, Leisten, Beschläge, Fugenbänder), wird Textur oder Detailfläche (`detailFaces`), kein Quader. Ausnahmen nur für Teile, die man auch von der Seite deutlich sieht, etwa Geländer, Masten oder Dachrinnen.
- **Nichts Verdecktes:** Keine Körper hinter Wänden, unter Dächern oder im Boden, keine Innenwände ohne Sicht. Böden und Unterseiten nur, wenn die Kamera sie erreicht.
- **Rundungen:** Röhren bekommen ihre Seitenzahl automatisch nach Radius (`tubeSides`). Eigene Ringe oder Lofts mit vielen Segmenten nur für große, prägende Rundungen.
- **Wiederholung:** Gleiche Baugruppen (Fenster, Läden, Zaunfelder, Bänke) einmal definieren und platzieren, nicht je Exemplar abwandeln. Gleiche Objekte (Laternen, Zäune, Wagen einer Bauart, Signale, Figuren) in lokalen Koordinaten bauen und über `place` setzen: Bitgleiche Geometrie wird auf der Karte einmal hochgeladen und als Instanzen gezeichnet. Varianten gehören in eigene Vorlagen, nicht in verschobene oder zufällig abgewandelte Eckpunkte.
- **Ersatz ohne Bild:** Was als Textur entsteht, braucht einen prozeduralen Ersatz in Flächenfarbe, der Form und Lesbarkeit hält (z. B. Scheibe dunkel, Gardinen heller Streifen).
- **Budget:** Richtwerte je Modell: Wohnhaus bis 30 000 Eckpunkte, großes Gebäude (Gutshaus, Gasthof, Bahnhof) bis 60 000, Figur bis 8 000, Wagen bis 50 000. `tests/unit/render-budget.test.ts` wacht über die Karte; schlägt er an, zuerst nach den Regeln oben prüfen und das Budget nur bewusst erhöhen.

## Abnahme

1. Neues Objekt im gemeinsamen Testgleis unmittelbar neben das Stellwerk setzen, mit korrekten realen Maßen und gleichem Zoom. Zur Detailprüfung zusätzlich nah heranzoomen; ein Vergleich bei unterschiedlich großen Bildschirmbildern genügt nicht.
2. Beide Ausrichtungen und eine schräge Drehung prüfen. Oberflächen dürfen nicht unpassend rotieren, Maßstab oder Anker verändern. Kanten und Übergänge müssen auch ohne Texturen funktionieren.
3. Haus, Dach, Fenster, Lampe, Holz und Stein als zusammengehörige Gruppe beurteilen. Mehr Textur allein ist kein Nachweis eines passenden Stils.
4. Quellen und bewusste historische Vereinfachungen dokumentieren. Eine gestalterische Ähnlichkeit zum Stellwerk beweist keine konkrete preußische Normalbauart.

Die gemeinsame Bahnsteig-Aufstellung ist unter `/asset-lab.html?setup=platform` erreichbar. Der Referenzeintrag „Stellwerk“ lässt sich dort über die gemeinsame Objektsuche ergänzen. Materialentstehung und Prompts stehen in [PLATFORM_MATERIAL_PROMPTS.md](PLATFORM_MATERIAL_PROMPTS.md).
