# Bahnarbeiterhäuser und Nutzgärten

## Gestaltung und Maße

Freier Gebäudeentwurf im Materialstil des vorhandenen Stellwerks, keine Rekonstruktion einer bestimmten preußischen Normalzeichnung. Maße, Wohnungsaufteilung und Gartenabmessungen sind gestalterische Annahmen. Der Typ kombiniert einen schlichten Backsteinbau mit ausgebautem Dachraum und Nutzgarten; er erhebt keinen Anspruch auf eine belegte Siedlung oder Bauordnung um 1920.

Ein Wohnmodul ist 5,60 m breit und 7,20 m tief. Das Doppelhaus verbindet zwei Module unter einem durchgehenden Satteldach. Sockeloberkante 0,24 m, Traufe 3,75 m, First 6,40 m, Schornsteinaustritt 7,06 m. Der Garten schließt an die Eingangsseite an und belegt je Wohnung 5,60 × 10 m. Er bleibt unabhängig vom Haus platzierbar. Der Holzschuppen misst 2,20 × 1,80 m, Gemüsebeete 1,25 × 2,40 m. Zäune lassen sich an ihren Anfangs- und Endankern fortsetzen; Tor, Wäscheleine und Schuppen haben eigene Anker. Die Bank am Haus verwendet dieselben Bauteile und Sitzanker wie die Bahnsteigbank.

## Bauteilstruktur

`worker-house-layout.ts` hält Maße, Varianten und Öffnungsraster. `worker-house-model.ts` setzt Haus- und Gartenmodule zusammen; `placedWorkerHouseParts` liefert dieselben metrischen Assembly-Bauteile für jede Ausrichtung und spätere Kartenverwendung. Wände bestehen aus Segmenten um die Fenster- und Türöffnungen. Fensterrahmen, zurückgesetzte Verglasung, Gardinen, gemauerte Stürze und Blumen folgen dem jeweiligen Wandteil. Giebelöffnungen werden aus der Giebelfläche ausgespart. Ein zurückhaltendes Ziegelgesims mit vorstehenden Bindern liegt direkt unter der Traufe. Dachüberdeckungen haben eigene Flächen und Abschlusskanten; Dachrinne, Fallrohre und Schornsteine bleiben separate Bauteile.

Gartenboden, Wege und Beeterde sind als Unterlagen markiert. Die feste Lab-Projektion zeichnet diese zuerst und die Schornsteine zuletzt, um die Grenzen der mittleren Flächentiefensortierung zu umgehen. Dabei werden weder Rückseiten entfernt noch Modellteile kamerabhängig verändert. Der bestehende Assembly-GPU-Pfad kann dieselbe Geometrie mit Tiefenpuffer zeichnen. Es gibt keinen Rasterexport und keinen Texturcache des Gesamtmodells. Der Lab-Objektcache hält die unveränderte Geometrie bis zum Wechsel von Variante oder Objektwinkel; Positionsänderungen verschieben den bestehenden Container.

Materialkacheln für Ziegel, Dach, Holz, Eisen, Stein und Kies kommen aus dem bestehenden gemeinsamen Bestand. Es werden keine neuen Bilddateien erzeugt. Pflanzen, Wäsche und Gartenboden sind einfache metrische Geometrie; Gemüse wächst nicht und Wäsche bewegt sich nicht. Es gibt keine Innenräume, Bewohnerlogik, Baukosten oder Betriebswirkung. Bei einer späteren Kartenintegration hängen diese reinen Kulissenobjekte an `sceneryEnabled()`.

## Sichtprüfung

Die gemeinsame Lab-Aufstellung `setup=worker-houses` stellt Einzelhaus und Doppelhaus, das modulare Stellwerk als Materialreferenz sowie einzelne Gartenteile bei gleichem Metermaßstab nebeneinander. Die normale Objektsuche, Auswahl, Platzierung, Drehung und Ankeranzeige gelten auch für diese Bauteile. Die Aufstellung benutzt einen eigenen Lab-Speicherschlüssel und verändert keinen Spielstand. Modellprüfungen sichern endliche Geometrie, vollständige Bauteilketten, starre Ankertransformationen und die Zuordnung der Gartenwege zu den Türen. Browsertests prüfen Platzierung und gespeicherte Drehung im Lab sowie das Ein- und Ausblenden der Hausgruppe über die Kulisseneinstellung.

## Zweigeschossiger Fotoentwurf

Die zusätzliche Variante `estate` folgt dem vom Nutzer beigesteuerten Foto eines hell verputzten Hauses mit Backsteinsockel, grünen Fensterläden, Walmdach und drei giebelständigen Dachgauben. Das Foto enthält keine verifizierbare Orts- oder Datumsangabe; der Entwurf behauptet keine bestimmte preußische Bauart. Breite 19 m, Tiefe 8,80 m, Sockel 0,95 m, Traufe 7,25 m und First 10,40 m sind aus den Proportionen angenommene Modellmaße. Die Aufteilung in zwei Haushälften mit je drei Fensterachsen und je einem Eingang vorne und hinten ist frei gestaltet. Die mittlere Fensterachse entfällt; sechs Achsen verteilen sich gleichmäßig über die Fassade.

Die Variante `estate-house` liefert nur das Gebäude. Zwei rückwärtige Nutzgärten verwenden die vorhandenen Gartenmodule mit je 9,50 m Breite und 10 m Tiefe. Zusammen schließen sie über die vollen 19 m an die Hausbreite an; die Wege folgen den beiden rückwärtigen Türen. Fenster, Läden, Eingang, Dachgauben, Dach, Entwässerung und Kamine bleiben eigene Bauteile. Die Dachflächen sind an den Gauben ausgespart; Gaubendächer schneiden die Hauptdachfläche am tatsächlichen Anschluss. Kleine Wand- und Dachflächen begrenzen die Verdeckungsfehler der festen Lab-Projektion, ohne Kamerawinkel auszuwerten oder Rückseiten zu entfernen. Die gemeinsame Aufstellung `setup=worker-estate` hat einen getrennten Speicherschlüssel und enthält das kleine Backsteinhaus sowie das Stellwerk zum Maßstabsvergleich.

## Kartenaufstellung

`worker-house-sites.ts` legt die kleine Hausgruppe nördlich der Bahnhofstraße fest: das zweigeschossige Haus bei (550, 208), ein Backsteindoppelhaus bei (578, 204) und ein kleines Backsteinhaus bei (596, 204). Die Gärten und kurzen Wege schließen an die Straße bei y = 225 an. Die Grundstücke liegen im bereits von Vegetation freigehaltenen Ortsbereich. `world-view-worker-houses.ts` baut dieselben Assembly-Modelle einmalig als GPU-Geometrie auf. Verdeckung und Drehung folgen dem gemeinsamen Tiefenpuffer; es gibt keine Neuzeichnung oder Texturkopie pro Kamerawinkel. Die gesamte Gruppe hängt an `sceneryEnabled()` und wird mit `?kulisse=aus` ausgeblendet.

## Bahnhofsviertel

`settlement-layout.ts` legt nach dem Bebauungsplan „Bahnhofsviertel Falkenried, Stand 1915“ das Viertel zwischen Landstraße und Empfangsgebäude fest:

- **Straßen:** Eine 7 m breite Bahnhofstraße führt von der Landstraße auf die Achse des Empfangsgebäudes (x = 569) bis zum Bahnhofsvorplatz (68 × 22 m). Der 5 m breite Lindenweg kreuzt sie parallel zur Landstraße; an der Kreuzung liegt ein Platz von 24 × 20 m. Straßen und Plätze sind Sandflächen der Geländegewichtskarte mit eigener Detailfläche.
- **Häuser:** 14 Häuser aus den vorhandenen Typen säumen die Südseite der Landstraße und des Lindenwegs. Sie stehen mit der Front zur Straße hinter einem 2,5 m breiten Vorgarten (beim Putzhaus 3 m), ein Kiesweg führt von jeder Tür zur Straße. Die Nutzgärten liegen hinter dem Haus: Die Varianten `single-rear` und `double-rear` hängen die Gärten wie beim Putzhaus an die Rückwand und drehen sie um 180°.
- **Bäume:** Auf dem Kreuzungsplatz steht eine Friedenseiche, am Vorplatz stehen zwei Bäume (Ahorn als Ersatz, bis es Linden gibt). Der Siedlungsbereich ist von der zufälligen Bepflanzung ausgenommen.

Häuser, Straßen, Plätze und Bäume sind Ortsbebauung und hängen an `sceneryEnabled()`. - **Ausstattung:** `village-furniture.ts` baut eine gusseiserne Schwengelpumpe mit Steintrog und eine Litfaßsäule (beide auf dem Vorplatz) sowie ein Kriegerdenkmal 1870/71 aus gestuftem Granitsockel, Postament mit Bronzetafel, Obelisk und Kettenzaun (auf dem Kreuzungsplatz, Tafel zur Kreuzung). Sie stehen als Module „Ortsausstattung“ im Katalog der Arbeiterhäuser. An der Bahnhofstraße und am Vorplatz stehen acht Laternen; sie verwenden das Modell der Bahnsteiglaterne.

- **Läden:** `village-shop.ts` baut Kolonialwarenhandlung und Bäckerei aus dem Doppelhaus-Baukasten (11,2 × 7,2 m) mit eigener Wandliste: zwei Schaufenster und eine Ladentür zur Landstraße, ein weiteres Schaufenster an der Giebelseite zur Bahnhofstraße und ein dunkelgrünes Ladenschild. Die Schrift „KOLONIALWAREN“ bzw. „BÄCKEREI“ ist eine mitgeführte Anschrift (`liveDecal`) und erscheint auf der Karte. Die Bäckerei hat hinten einen Backstubenanbau mit Pultdach und 8 m hohem Ofenschornstein. Beide stehen an den Ecken der Einmündung und im Katalog der Arbeiterhäuser.

- **Am Vorplatz:** Die Bahnhofswirtschaft „Zum Bahnhof“ (`village-inn.ts`) nutzt den Putzhaus-Baukasten mit eigener Wand- und Eingangsliste: zweigeschossiger Putzbau mit Walmdach und Gauben, im Erdgeschoss sechs große Gaststubenfenster mit Blumenkästen und ein mittiger Eingang, zwischen den Geschossen ein rotbraunes Schriftband „GASTHOF ZUM BAHNHOF“. Das Kaiserliche Postamt ist ein Ziegelbau aus dem Ladenbaukasten mit mittigem Eingang, Schild „KAISERLICHES POSTAMT“, blauem Reichspost-Briefkasten neben der Tür (bis 1934 waren die Briefkästen blau) und einem Telegrafen-Dachständer mit zwei Traversen und Isolatoren auf dem First. Beide stehen sich an der Bahnhofstraße zwischen Lindenweg und Vorplatz gegenüber. Alle Schilder beschreibt `village-signs.ts`.

- **Handwerk und Feuerwehr:** `village-trades.ts` baut die Schmiede (Ziegelbau mit hölzernem Wagentor, 8 m hoher Esse an der Rückseite und offener Remise mit Pultdach, unter der der Beschlagstand steht) am Westende des Lindenwegs und das Spritzenhaus (einachsiger Ziegelbau mit Spritzentor und 10,6 m hohem Schlauchturm mit Zeltdach) am Ostende, daneben den Löschteich mit Holzeinfassung.

- **Telegrafenleitung:** `telegraph-line.ts` stellt beiderseits des Bahnhofs entlang der Hauptbahn nach Westhafen und Lindenau alle 45 m einen 7,5 m hohen Holzmast auf, 9 m nördlich der Gleisachse und damit außerhalb von Wärterweg und Drahtzugtrasse. Jeder Mast trägt zwei Querträger mit je vier Porzellanisolatoren; zwischen den Masten hängen acht Leitungen mit 0,35 m Durchhang. Die Leitung ist Kulisse und hängt an `sceneryEnabled()`; ein einzelner Mast steht als Modul im Katalog.

Die im Plan schraffierten Gebäude (Volksschule, Güterschuppen, Abort, Milchbank) haben noch keine Modelle; ihre Grundstücke bleiben frei.
