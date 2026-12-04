# Sägewerk im Gebäudebaukasten

Abgenommener Baukasten, lokal in der Spielwelt und unter `/asset-lab.html?setup=sawmill` verfügbar. Verbindliche Materialreferenz bleibt das vorhandene Stellwerk; zusätzlich stehen das neue Bahnhofstellwerk und das bisherige Sägewerk in derselben Aufstellung bei gleichem metrischem Maßstab.

## Bauform und Quellen

Die bisherige lange Holzhalle mit dunkler Dachdeckung wird als räumlicher Baukasten interpretiert: 24 × 7 m große Sägehalle, Traufe 4,10 m, First 5,85 m, gemauerter Maschinenanbau 6 × 4 m und freistehendes Holzlager mit offenem Unterstand. Die Gesamtanlage bleibt innerhalb der bisherigen 42 × 16 m großen Industriefläche. Verschalte Holzwände, Sprossenfenster, zweiflügelige Schiebetore mit Laufschienen, Dachlüfter und Rinnen sind eigene Geometrie. Der Maschinenanbau erhält einen 8,6 m hohen gemauerten Schornstein. Holzstämme, Bretter mit Stapelleisten und Restholz liegen in getrennten Baugruppen.

- [Museum Sagar – Ausstellung](https://www.museum-sagar.de/ausstellung/): Vertikalgatter von Gebrüder Lein aus Pirna von 1895 im ursprünglichen Sägewerksgebäude; Dampfmaschine, Gatter und Transmission als technische Funktionsreferenz.
- [LVR-Freilichtmuseum Lindlar – Sägegatter](https://freilichtmuseum-lindlar.lvr.de/de/museum/gebaeude/oberlingenbach/saegegatter/saegegatter_1.html): ergänzende Recherchequelle zu Gatterbetrieb und historischen Aufnahmen. Der Suchauszug war erreichbar, die vollständige Seite beim Abruf nicht; daraus werden keine Gebäudemaße übernommen.

Die Architektur ist ein freier Spielentwurf, keine belegte KPEV-Normalbauart und keine Rekonstruktion des Museums Sagar. Die dunkle Dachhaut ohne zusätzliche Konturlinien orientiert sich an der bisherigen Spielgrafik; ihr exaktes historisches Deckmaterial ist nicht belegt. Maschinen im Inneren, Transmission, Rauch und Produktionsanimation sind nicht dargestellt. Das Maschinenhaus ist vorläufig ein geschlossener Baukörper ohne ausgestalteten Zugang.

## Gemeinsame Definition

`src/rendering/sawmill-model.ts` definiert die metrischen Bauteile, `sawmill-drawing.ts` die wiederverwendbare Darstellung für Lab und späteren Spieleinbau. Die Projektion bleibt x, y − 0,55 × z. Körperdrehungen erfolgen vor der Projektion, Wände und Schornstein bleiben aufrecht. Es werden vorhandene diffuse WebP-Materialkacheln mit prozeduralen Ersatzfarben geteilt, keine neuen Gesamtbilder oder eingebrannten Bodenschatten erstellt. Die statische Lab-Darstellung wird mit 64 px/m zwischengespeichert und beim Schwenken wiederverwendet.

Der zentrale Katalog enthält Gesamtanlage, Sägehalle, Maschinenhaus und Holzlager. Stabile Anker am Wurzelbauteil `sawmill`: `ground`, `loading`, `logs`, `boards`, `engine`, `selection`. Die Dachbauteile besitzen `ridge` und `eave`. Diese Punkte sind vorläufige Grafikanker und keine neuen betrieblichen Interaktionspunkte.

## Abnahmeaufstellung

- SA01: neuer Gesamtentwurf.
- W01: bisheriges Sägewerk zum Vergleich.
- SW01: neuer Bahnhofstellwerk-Baukasten.
- S01: verbindliches altes Stellwerk als Materialreferenz.
- T01: T3 am gemeinsamen Testgleis zum Größenvergleich.

Die gemeinsame Auswahl bietet freie Drehung und Gegenrichtung. Dachdeckung, Holzton, Torgröße, Lagerproportionen und Bodenübergang sind im Lab abgestimmt. Der lokale Spieleinbau setzt dieselbe Gesamtanlage innerhalb der bestehenden Industriefläche neben das Anschlussgleis. Der vorbereitete grafische Ladeanker verändert weder Haltepunkte noch Produktionslogik.

Lokal visuell geprüft wurden die gerade Ansicht, 20° und die Gegenrichtung 200° sowie eine nähere Ansicht von Tor und Holzfassade. Die Browserkonsole blieb fehlerfrei. Der Schornsteinkopf wird über den Dachflächen dargestellt, damit er in Gegenrichtung sichtbar bleibt. Die Gestaltung ist abgenommen.

## Überarbeitung der Fassadenlesbarkeit

Fenster stehen mittig zwischen den Pfosten, das Schiebetor liegt im letzten freien Gefach. Brettfugen lassen die Fensterflächen frei. Die langen Seiten besitzen senkrechte Pfosten, aber keine durchlaufenden Querbalken oder schrägen Streben. Beide schmalen Stirnseiten erhalten einen durchgehenden Mittelpfosten und zwei schräge Streben von den äußeren Fußpunkten zum oberen Bereich des Mittelpfostens. Sichtbare Fassaden erhalten eine eigene Zeichenlage vor den Öffnungen, damit das Fachwerk in der geraden Ansicht nicht von den großen Wandflächen überdeckt wird. Dunklere Balken und eine senkrecht orientierte, deutlichere Holzmaserung verwenden eigene Materialkennungen; bestehende Gebäude ändern dadurch ihren Holzton nicht. Die Dachflächen besitzen keine zusätzlichen Kontur-, Naht- oder Rasterlinien mehr; Materialstruktur und Licht gliedern die Flächen. Die durchgehenden Längsriegel über und unter den Fenstern entfallen.

Die verbliebenen hellgrauen Abschlüsse am Sägewerk sind reduziert: Schornsteinkappe aus Ziegel statt heller Steinplatte, kleine Dachlüfter mit knappem dachfarbenem Abschluss und bündige Ziegelsockel statt überstehender grauer Fundamentkanten. Die Rinnen besitzen einen dunklen warmen Metallton. Diese Ausführung betrifft ausschließlich den Sägewerkentwurf.

Im Hof stehen zusätzlich zwei fertige Bretterpakete mit Stapelleisten und schmalen Bändern: ein langes Paket parallel zur Halle und ein kürzeres quer dazu. Unter dem offenen Unterstand ergänzt ein quer ausgerichteter kurzer Brettstapel die Langware. Ein zweiter, niedriger Rundholzstapel steht quer zum bisherigen Stapel. Die zusätzlichen Gruppen bleiben innerhalb der bisherigen Aufstellfläche; Tor und dessen unmittelbarer Zugang bleiben frei.

Die Spielansicht ersetzt die bisherige Sägewerksgrafik und die alten schematischen Holzstapel durch die gemeinsame Gesamtanlage. Sie wird beim Szenenaufbau einmal mit 64 px/m zwischengespeichert. Auswahl und Betriebsdialog bleiben an der bisherigen Industriefläche, Gleis und Ladezone unverändert.

In der lokalen Spielwelt wurden Gesamtanlage und Holzlager am geraden Anschlussgleis visuell geprüft. Der Hof endet vor dem Schotterbett, die bestehende Ladezone bleibt frei. Ein Klick auf die neue Halle öffnete die Betriebsübersicht des Sägewerks.
