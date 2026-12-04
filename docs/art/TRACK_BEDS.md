# Sand- und Schotterbett

Das Gleisbett liegt als statisches Polygonband entlang der unveränderten Gleisgeometrie unter Schwellen, Schienen, Seilzügen und Gebäuden. Überlappende Äste verbreitern das Bett an Weichen; ihre Texturen teilen dieselben Weltkoordinaten. Drei schmale, transparente Randzonen bilden eine weiche Schulter ohne dunkle Umrandung. Die Körnung verändert weder Gleislage noch Freimeldung oder Fahrphysik.

Die Bahnhofsgleise einschließlich beider Gleisharfen verwenden ein 5,4 m breites Sandband. Die leicht rostbraune Schotterbettung auf Strecke, im Bw und an den Industrieanschlüssen ist 4,3 m breit. An beiden Bahnhofseinfahrten überblendet Sand auf 12 m in Schotter. Diese Materialzuordnung ist eine gestalterische Vereinfachung und keine Rekonstruktion einer bestimmten preußischen Oberbauvorschrift.

Beide Materialien wiederholen eine 2 × 2 m große WebP-Kachel mit 128 × 128 Laufzeitpixeln, also 64 px/m, Repeat und Mipmaps. Der Sand verwendet die vorhandene feine Bahnsteigkörnung; der Schotter eine eigene neue Kachel. Eine zurückhaltende helle Staublasur beruhigt beide Oberflächen. Fehlen Bilder, bleiben Bandgeometrie, Randzonen und Materialfarbe erhalten. Geometrie und Texturen werden einmalig aufgebaut; pro Frame werden weder Steine noch Körner erzeugt.

Im gemeinsamen Testgleis zeigt `/asset-lab.html?setup=track-beds` beide Materialien mit identischen Schwellen und Schienen direkt neben dem Stellwerk. Beide Einträge sind über den zentralen Katalog frei platzierbar und drehbar. Die Karte und die Probe verwenden dieselbe Bandzeichnung, Texturskalierung und Schulter.

## Materialentstehung

Die Schotterkachel wurde als neue diffuse Materialoberfläche generiert und anschließend auf 128 × 128 Pixel verkleinert und als WebP mit Qualität 86 gespeichert. Der Generierungsauftrag verlangte eine nahtlos wiederholbare, senkrechte Draufsicht auf dicht gepackte kantige, gebrochene Steine, warmgraue bis graubraune Mineraltöne, nur dezente rostockerfarbene Anteile, weiches Umgebungslicht ohne starke Schatten oder Glanz sowie keine Gleise, Schwellen, Vegetation oder Schrift. Die endgültige metrische Wiederholgröße beträgt 2 m; sie wird durch die Bandzeichnung festgelegt.

Die neue Grafik ist keine historische Bildquelle. Beleuchtung, Kontrast, Körnung und Gebrauchsspuren orientieren sich an der bestehenden Stellwerksreferenz. Sand und Schotter bleiben Bodenmaterialien ohne eingebrannte Fahrzeug- oder Gebäudeschatten.
