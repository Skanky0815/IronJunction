# Dampfschläge

`exhaust.pcm` enthält acht Ausschnitte zu je 300 ms, mono, 48 kHz, vorzeichenbehaftetes PCM16 Little Endian ohne Header. Die Reihenfolge entspricht zweimal vier Auspuffschlägen je Radumdrehung. Die Zuordnung zu den Loktypen ist eine klangliche Annäherung.

Neue Fahrzeuge mit `kind: 'locomotive'` verwenden die Aufnahmen automatisch. `loco-hearing.ts` wählt ab 0,8 m Treibradradius die Schnellzuggruppe, sonst unter 11,5 m Fahrzeuglänge die kleine Tenderlok und für längere Loks die Güterzuggruppe. Der Radius aus `steamPoints` bestimmt auch den Abstand der vier Schläge pro Radumdrehung. Modelle ohne Eintrag verwenden 0,7 m Radius.

- [South Australian Railways Garratt 406 starts off](https://commons.wikimedia.org/wiki/File:South_Australian_Railways_Garratt_406_starts_off.ogg), Südaustralien, 1969, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Aus dem Bereich 14,67–18,35 s stammt der tiefe Anteil der Schläge.
- [Steam engine](https://commons.wikimedia.org/wiki/File:Steam_engine.ogg), David Lawrence (aradlaw), Huntsville, Ontario, 2008, PDSounds Nr. 632, vom Urheber gemeinfrei freigegeben. Aus dem Bereich 32,65–34,49 s stammt das Ausströmgeräusch.

Beide Aufnahmen wurden in einzelne Schläge geschnitten, auf Mono und 48 kHz gebracht, frequenzgefiltert, im Pegel angeglichen, gemischt und an den Schnittkanten ein- und ausgeblendet. Der Sound-Worker passt die Tonhöhe an die Lokgruppe an und verkürzt das Ausklingen mit zunehmendem Tempo. Die Dampfschläge enthalten ausschließlich die bearbeiteten Aufnahmen. Fehlt die Datei, bleiben die Dampfschläge stumm.

## Rollgeräusche, Kesselrauschen, Bremsen, Luftpumpe und Kupplungen

`running.pcm` enthält Mono-PCM16 Little Endian mit 24 kHz. Auf sechs Sekunden Dampf folgen acht Sekunden Rollgeräusch und sechs einzeln ausgelöste Schienenstöße zu je 160 ms. Anschließend folgen sechs Sekunden Bremsenschleifen und sieben Sekunden Bremsenquietschen. Es folgen zwei Pumpenläufe von 7 und 9,4 Sekunden, je zwei Sekunden An- und Abkuppeln und drei Pufferstöße zu je 320 ms. Die Schleifen werden an ihren Enden überblendet. Die Quellenangaben stehen auch im Impressum.

- [WWS SteamlocomotiveS06-018Steamrelease](https://commons.wikimedia.org/wiki/File:WWS_SteamlocomotiveS06-018Steamrelease.ogg), Boštjan Troha, Work With Sounds / Technical Museum of Slovenia, 2014, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Ausströmender Dampf der 06-018 ab Sekunde 22, verlangsamt, gefiltert und im Pegel angepasst, dient als Annäherung an das Kesselrauschen.
- [Стук колёс поезда](https://commons.wikimedia.org/wiki/File:Стук_колёс_поезда.ogg), Ural-66, 2014, [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Tiefpassgefilterte Wageninnenaufnahme von Sekunde 163 bis 172 mit ausgeglichenem Pegel. Die einzelnen Radstöße stammen aus dem Abschnitt zwischen Sekunde 158 und 216 und wurden gefiltert, zeitlich gedehnt und ausgeblendet.
- [G47-16-Steam Train In Stop.wav](https://freesound.org/people/craigsmith/sounds/438765/), craigsmith, [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Aus der Einfahrt eines Dampfzugs stammen die Reibgeräusche (55,25–62,25 s) und das Quietschen (63,15–70,85 s). Beide Ausschnitte sind frequenzgefiltert und im Pegel angepasst. Das Quietschen um 1,1 kHz ist abgesenkt.
- [WWS Airpumpsteamlocomotive](https://commons.wikimedia.org/wiki/File:WWS_Airpumpsteamlocomotive.ogg), Konrad Gutkowski und Julian Blaschke, Work With Sounds, 2014, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Die Luftpumpe der preußischen P 8 38 2267 dient für alle Lokgruppen. Zwei Ausschnitte (3–10 s und 25,2–34,6 s) wurden auf Mono gebracht, gefiltert, im Pegel angepasst und an den Schnittkanten ein- und ausgeblendet. Die Abspielgeschwindigkeit bleibt unverändert.
- [Train car coupling sounds](https://freesound.org/people/toam/sounds/198605/), toam, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Die Arbeit an der Kupplung liefert das Klacken beim Ankuppeln (17,50–18,98 s) und die beiden Ausschnitte für das Abkuppeln (19,92–21,44 s und 28,42–28,96 s).
- [Rail Cars Slam Hard and Couple Together Air Released](https://freesound.org/people/WeenyBeany/sounds/750751/), WeenyBeany, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Aus der bisherigen Mischung für das Ankuppeln werden der tiefe Pufferstoß (0,28–0,96 s der Mischung) und das mechanische Einrasten (ab 1,00 s) mit kurzen Blenden getrennt abgespielt. Die Pufferstöße beim Anfahren stammen aus derselben Aufnahme ab 0,102, 0,476 und 0,668 s. Alle Puffer- und Kupplungsausschnitte wurden gefiltert, im Pegel angepasst und mit kurzen Blenden gemischt.

Bei fehlender oder unvollständiger Datei bleiben Puffer und Kupplungen stumm. Für die übrigen sechs Geräusche verwendet der Worker die prozedurale Ersatzdarstellung.

## Zylinderentwässerung

`drain.pcm` enthält 2,8 Sekunden Mono-PCM16 Little Endian mit 24 kHz. Die Aufnahme [Amos gas engine – Thinktank](https://commons.wikimedia.org/wiki/File:Amos_gas_engine_-_Thinktank_-_Andy_Mabbett_-_2015-02-12_-01.flac) von Andy Mabbett (2015) dokumentiert das Anwärmen einer stationären Dampfmaschine mit offenen Entwässerungshähnen. Der Ausschnitt (43,93–46,73 s) wurde auf Mono gebracht, gefiltert, im Pegel angepasst und an den Schnittkanten ein- und ausgeblendet. Original und Bearbeitung stehen unter [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Fehlt die Datei, entfällt das Zischen.

## Wasserkran und Bekohlung

`depot.pcm` enthält Mono-PCM16 Little Endian mit 24 kHz. Auf zehn Sekunden Wasser folgen zwei Ausschnitte von je 1,5 Sekunden für das Auskippen des Hunts. Bei fehlender Datei bleiben beide Vorgänge stumm.

- [hot water gushing out of a metal tap.aif](https://freesound.org/people/Tomlija/sounds/110103/), Tomlija, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Aus einem Metallrohr strömendes Wasser in Temerin, Serbien. Ausschnitt ab Sekunde 12 auf 94 % Geschwindigkeit verlangsamt, gefiltert, im Pegel angepasst und mit einer Sekunde Überblendung geloopt.
- [Forge – Adding coal](https://freesound.org/people/ldezem/sounds/386143/), ldezem, und [SpadeCoal.wav](https://freesound.org/people/Hotlavaman/sounds/108676/), Hotlavaman, beide [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Für die beiden Schüttgeräusche wurden Kohle beim Nachlegen in der Schmiede und mit einer Schaufel bewegte Holzkohle geschnitten, verlangsamt, gefiltert, im Pegel angepasst und gemischt.

## Mechanik im Bahnbetriebswerk

`workshop.pcm` enthält zehn Mono-Ausschnitte in PCM16 Little Endian mit 24 kHz. Die Reihenfolge und Länge stehen in `recorded-workshop.ts`. Die Geräusche stammen aus OpenAI Sound. Für Sand, Schlacke, Rauchkammertür, Kran und Ventil wurden auch Schüttgut, Tür, Schaufel und Winde aus `industry.pcm` und `yards.pcm` geschnitten, im Tempo angepasst und zugemischt. Die Drehscheibe hat einen einmaligen Anlauf vor der überblendeten Rollschleife. Der Riegel ist ein eigener Anschlag.

## Sägewerk und Schotterwerk

`industry.pcm` enthält Mono-PCM16 Little Endian mit 24 kHz. Die Reihenfolge und Dauer stehen in `recorded-industry.ts`. Die sechs Ausgangsgeräusche (Gattersäge, Brecher, Holz- und Stahltür, Bretter und Schotter) wurden mit OpenAI Sound erzeugt, geschnitten und im Pegel angeglichen. Maschinen und Verladung sind überblendet, dem Brecher ist verlangsamter Schotter beigemischt. Aus den Türgeräuschen stammen auch die Schließgeräusche und das Ticken der Uhr.

## Ladeplätze und Hafen

`yards.pcm` enthält acht weitere Geräusche aus OpenAI Sound, ebenfalls in Mono-PCM16 Little Endian mit 24 kHz. Handkarren, Kisten, Säcke, Kohleschaufel, Wasser am Kai, Winde und Pferdegespann sind zugeschnitten, im Pegel angepasst und für die Wiederholung überblendet. Die Ladenglocke ist ein einzelner Ausschnitt. Die Zuordnung zu den örtlichen Betrieben und Waren steht in `industry-profiles.ts`.

## Bahnsteig

`platform.pcm` enthält fünf Ausschnitte in Mono-PCM16 Little Endian mit 24 kHz. Die vier Aufnahmen aus OpenAI Sound liefern das Öffnen und Schließen der Abteiltür, Schritte auf dem Bahnsteig, das Absetzen eines Koffers und den Gepäckkarren. Die Ausschnitte sind geschnitten, im Pegel angepasst und an den Rändern ausgeblendet. Schritte und Karren sind zusätzlich dynamisch komprimiert.

## Umgebung und Natur

`nature.pcm` enthält 18 Mono-Ausschnitte mit 24 kHz in PCM16 Little Endian. Die ersten elf Ausschnitte aus zehn mit OpenAI Sound erzeugten Aufnahmen wurden gefiltert, geschnitten und im Pegel angepasst. Aus der Feldaufnahme stammen sowohl der ruhige Wiesenausschnitt als auch das kurze Trommeln. Wind, Wiese und Grillen sind an den Enden überblendet. Vogelrufe und Hundegebell erklingen einzeln in wechselnden Abständen. Reihenfolge und Längen stehen in `recorded-nature.ts`.

Die sechs weiteren Ausschnitte in derselben Datei stammen aus OpenAI Sound. Schiffshorn, Möwen und Festmacher sind am Hafen verortet. Aus der Fuhrwerksaufnahme wurde eine Vorbeifahrt mit leiser werdendem Ausklang geschnitten. Ladenglocke, Tür und Geschirr sind aus den Geräuschen einer Ladenfront und eines Innenhofs isoliert. Das Hafenwasser bleibt Teil der Betriebsgeräusche.

Am Ende der Datei steht ein einzelner, gefilterter und ausgeblendeter Bronzeglockenschlag aus OpenAI Sound. Die Kirchturmuhr setzt daraus den Stundenschlag zusammen. Die Ortsdaten kommen von den Kirchenmodellen in Kleinwalde und Falkenried.

`line.pcm` enthält sechs mit OpenAI Sound erzeugte, geschnittene und im Pegel angepasste Geräusche in Mono (24 kHz, PCM16 Little Endian). Weichenzunge, Drahtzug und Flügelanschlag folgen der Bewegung auf der Karte. Schrankenantrieb und Stahlbrücke sind an den Enden überblendet. Der einzelne Herzstückschlag wird pro Achse ausgelöst. Die Schnittlängen stehen in `recorded-line.ts`.

## Handweichen

`hand-switch.pcm` enthält zwei Ausschnitte der Freesound-Vorschau von [Rautatievaihde, vaihde](https://freesound.org/people/YleArkisto/sounds/334138/) von YleArkisto, aufgenommen am 8. Dezember 1971 in Nummela, Finnland ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Für den Abzweig wurden 20,00–21,10 s und für den geraden Strang 22,15–23,25 s gewählt. Die Zuordnung zu den Stellungen ist eine Spielentscheidung. Beide Ausschnitte sind in Mono (24 kHz, PCM16 Little Endian), im Pegel angepasst und an den Schnittkanten ein- und ausgeblendet. Das Originaltempo bleibt erhalten.

## Tiere und Ortsleben

`village.pcm` enthält neun mit OpenAI Sound erzeugte Geräusche in Mono (24 kHz, PCM16 Little Endian). Die Reihenfolge und Längen stehen in `recorded-village.ts`. Die Ausschnitte wurden geschnitten, im Pegel angepasst und an den Rändern ein- und ausgeblendet. Die Schafe und das Froschkonzert bestehen aus mehreren Rufen mit leicht unterschiedlichen Tonhöhen. Auf dem Schulhof liegen Schritte und kurzes Lachen über den Ballgeräuschen. Die Vorbeifahrt des Automobils ist eine klangliche Annäherung. Das Mittags- und Abendgeläut verwendet den Glockenschlag aus `nature.pcm`.

## Führerstand

`cab.pcm` enthält sieben für das Spiel mit OpenAI Sound erzeugte und bearbeitete Geräusche in Mono (24 kHz, PCM16 Little Endian). Feuer, Fahrtwind und Armaturen laufen mit überblendeten Schleifenenden. Für das Nachlegen sind Öffnen der Feuertür, Schaufel, Kohlestücke, Feuer und Schließen zu einer Folge geschnitten. Regler, Raste der Steuerung und Luftventil sind einzelne Ausschnitte. Reihenfolge und Längen stehen in `recorded-cab.ts`. Die Simulation erfasst laufenden Kohleverbrauch. Als akustische Annäherung entspricht jede verbrauchte Portion von 3 kg einem Schaufelvorgang. Die Unterschiede zwischen T 3, T 11 und T 16.1 sind gestalterische Entscheidungen.

## Bahnhofsbüro und Stellwerk

`office.pcm` enthält sechs mit OpenAI Sound erzeugte Geräusche in Mono (24 kHz, PCM16 Little Endian). Die Reihenfolge und Längen stehen in `recorded-office.ts`. Die Ausschnitte sind geschnitten, im Pegel angepasst und an den Rändern ein- und ausgeblendet. Das Aufschlagen des Kassenbuchs verbindet Einband und Papier. Beim Umblättern gehen kurze Reibegeräusche in das Aufschlagen des Blatts über. Klangreferenz war [Flipping Book Page von DRAGON-STUDIO](https://pixabay.com/de/sound-effects/film-spezialeffekte-flipping-book-page-499646/). Alle verwendeten Ausschnitte stammen aus den eigenen Sound-Erzeugnissen. Die Feder setzt sich aus einzelnen Schreibbewegungen zusammen. Der Telegraph deutet einen Empfang an und übermittelt keinen kodierten Text. Die Stellwerksuhr wechselt in einer viersekündigen Schleife zwischen zwei Schlägen.
