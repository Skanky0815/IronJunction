# Räumliche Vegetation und Landschaft

Spiel und gemeinsames Testgleis verwenden dieselben räumlichen Definitionen für Eiche, Ahorn, Buche, Birke und Fichte sowie Hasel, Brombeere und Buchenjungwuchs. Eine wärmere Eichenvariante ergänzt das grüne Laub. Die alten Baumdraufsichten, schrägen Baum-Bilddateien, fertigen Waldbilder und ihre Loader sind entfernt.

## Konstruktion und Ansichten

Die Stämme sind unten leicht verbreitert und nach oben verjüngt. Gebogene Hauptäste setzen in verschiedenen Höhen an, tragen Gabeln und feinere Zweige und verjüngen ihre Querschnitte. Birken besitzen schlankere Stämme, helle Rinde mit unregelmäßigen dunklen Flecken und feineres, etwas herabhängendes Astwerk. Fichten besitzen neun Astetagen, seitliche Verzweigungen und daran verteilte Nadelbüschel. Laub wird auf transparenten, räumlich verteilten Flächen dargestellt. Diese bleiben zur Ansicht ausgerichtet, damit keine nadeldünnen Kanten entstehen.

Eine Waldgruppe enthält 23 Bäume verschiedener Arten und sieben Unterwuchsgruppen. Ihre Bodenpositionen folgen einer unregelmäßigen Spiralverteilung mit zusätzlichen Versätzen; es gibt keine geraden Pflanzreihen. Mehrere Größen, Frühherbst-Eichen und acht ungleichmäßig verteilte Drehwinkel lockern die Verteilung auf. Füllbäume und Sträucher schließen Zwischenräume zwischen den Gruppen.

Die Darstellung bleibt eine orthografische Three.js-Szene. Die räumlichen Modelle werden für eine begrenzte Menge von Ansichten mit 64 Pixeln pro Meter in transparente Rendertexturen gezeichnet. Instanzen teilen diese Ansichten. Auf der Karte gibt es höchstens 36 Ansichten: je vier Winkel für sechs Baumvarianten und drei Unterwuchsarten. Waldgruppen werden auf der Karte in ihre Einzelbäume und Sträucher zerlegt (`vegetation-forest.ts`), mit derselben Anordnung wie in der Gruppenansicht (`forestLayout`). Jeder Baum ist ein eigenes, mit der Kamera mitgedrehtes Billboard. Die Ansicht der ganzen Waldgruppe bleibt nur für die Einzelvorschau im Testgleis. Die ursprüngliche Geometrie eines erzeugten Bildes wird anschließend freigegeben. Neue Platzierungen und Kamerazoom erzeugen keine zusätzlichen Ansichten. Dies ist ein Laufzeit-Zwischenspeicher aus räumlichen Modellen, kein Rückgriff auf alte Baumgrafiken und keine frei drehbare 3D-Kamera.

Im Testgleis bleiben Naturcontainer beim Verschieben und Zoomen erhalten. Nur eine geänderte Bauart beziehungsweise Drehung wird neu aufgebaut. Entfernte Objekte und die spielweltbezogenen Ansichten werden beim Aufräumen freigegeben. Sichtbarkeitsprüfungen blenden außerhalb der Kamera liegende Vegetation aus; im Spiel werden die Modelle beim Kameraschwenk nicht neu konstruiert.

## Bepflanzung und freie Bereiche

Die Verteilung hängt ausschließlich vom Kartenseed ab. Waldgruppen, Füllbäume und Sträucher werden über den sichtbaren Anlagenbereich und seine nördlichen und südlichen Randflächen verteilt. Die Bepflanzung ist reine Kulisse, ohne Simulationszustand, Wachstum oder Forstwirtschaft. Spielstände werden nicht verändert.

Freihaltezonen berücksichtigen die gesamte konservativ bemessene projizierte Hülle eines Objekts, nicht nur den Stammfuß. Gesampelte Gleise einschließlich Abstandsreserve, Straßen, Flussufer, Stellwerke, Bahnhofsgelände, Bw, Werkhöfe und Ladestellen bleiben frei. Die drei vorhandenen Feldflächen und eine Ortsfläche nördlich des Bahnhofs bleiben ebenfalls unbepflanzt. Die kleine Stadt selbst ist damit noch nicht gebaut.

Die gemeinsame Flächendefinition steht in `landscape-layout.ts`; Straßen und Fluss werden aus denselben Koordinaten gezeichnet und freigehalten. Ein räumlicher Index beschleunigt die Freihalteprüfung. Die Füllbepflanzung darf sich mit Waldkronen überschneiden, bleibt aber außerhalb aller Infrastruktur- und Flächenreservierungen.

## Waldboden

Der Waldboden auf der Karte ist ein Kanal der Geländemischung (`src/rendering/terrain/`, siehe [TERRAIN_MATERIAL_PROMPTS.md](TERRAIN_MATERIAL_PROMPTS.md)). Jeder Waldstandort und jede Füllbepflanzung im Wald trägt einen Kreis zur Gewichtskarte bei. Der Shader franst die Ränder aus. Die Farbe bezeichnet Bodenmaterial, keinen Bodenschatten, und wird nicht in die Baumansichten eingebrannt. Der Waldboden hängt wie die Bäume an `sceneryEnabled()`. Die frühere Kachel `woodland-floor@0.102x.webp` nutzt nur noch die Einzelvorschau im Testgleis.

## Laufzeitmaterialien

Alle Dateien liegen unter `src/rendering/assets/trees`; Alpha bleibt bei Laub erhalten. Oberflächen und Ansichten besitzen keine eingebrannten Bodenschatten. Materialbilder werden geteilt, nicht je Objekt kopiert.

| Material  | Datei                                | Pixel     |
| --------- | ------------------------------------ | --------- |
| Eiche     | `oak-foliage-study@0.1x.webp`        | 128 × 128 |
| Ahorn     | `maple-foliage-study@0.1x.webp`      | 128 × 128 |
| Buche     | `beech-foliage-study@0.1x.webp`      | 128 × 128 |
| Birke     | `birch-foliage-refined@0.0875x.webp` | 112 × 112 |
| Fichte    | `spruce-foliage-study@0.0714x.webp`  | 128 × 64  |
| Hasel     | `hazel-foliage-study@0.0625x.webp`   | 80 × 80   |
| Brombeere | `bramble-foliage-study@0.0625x.webp` | 80 × 80   |
| Rinde     | `oak-bark-study@0.102x.webp`         | 128 × 128 |
| Waldboden | `woodland-floor@0.102x.webp`         | 128 × 128 |

Die beiden Flächenkacheln wiederholen sich über jeweils zwei Meter und verwenden Repeat und Mipmaps. Die Blattbilder orientieren sich am jeweils größten geteilten Büschel; kleinere Büschel verwenden Mipmaps derselben Quelle. Herstellung und Prompts sind in [VEGETATION_MATERIAL_PROMPTS.md](VEGETATION_MATERIAL_PROMPTS.md) dokumentiert.

## Prüfung und Grenzen

Die gemeinsame Aufstellung `/asset-lab.html?setup=tree-study` zeigt alle Baumarten, Unterwuchs und die Waldgruppe neben dem vorhandenen Stellwerk und der T3. Die Spielwelt nutzt dieselben Definitionen. Geprüft werden Seed-Reproduzierbarkeit, Kartenbegrenzung, gesampelte Gleisabstände, freie Felder und Ortsfläche, gedrehte Bodenpolygone und Materialgrößen. Browserprüfungen sichern Katalogbedienung, Wiederverwendung beim Zoomen und das Ausbleiben alter Baum-/Wald-Bildanfragen ab.

Verdeckung zwischen Baumkronen regelt der Tiefenpuffer je Einzelbaum; jeder Baum hat einen der vier Drehwinkel seiner Art. Mehr Vegetation erhöht vor allem Instanzzahl und sichtbare Überlagerungen. Der einmalige Ansichtsaufbau, Grafikspeicherbedarf und GPU-Füllrate bleiben Kostenfaktoren. Die Diagnoseattribute der Dev-Spielwelt zeigen Aufbaudauer, Anzahl der Ansichten, ungefähren RGBA-Speicher ohne Mipmaps sowie sichtbare Instanzen und Bodenabschnitte. Diese Werte sind keine allgemeine FPS-Garantie.
