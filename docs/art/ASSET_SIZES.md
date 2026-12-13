# Eingebundene Bildgrößen

Alle Runtime-Rasterbilder liegen als WebP vor; große Ausgangsbilder werden nicht zusätzlich geladen. Kartenbilder werden nach ihrem metrischen Einsatz bemessen (64 px/m mit höchstens zehn Prozent Reserve). Der im Namen stehende Verkleinerungsfaktor wird als Texturauflösung gelesen, damit Anker und Bildausschnitte in Originalpixeln gültig bleiben.

| Kartenbild              | Tatsächliche Pixelmaße | Dateifaktor |
| ----------------------- | ---------------------: | ----------: |
| T3                      |              694 × 347 |       0,391 |
| G8.1                    |             1405 × 468 |       0,647 |
| T11                     |              916 × 305 |       0,422 |
| Abteilwagen II. Klasse  |              914 × 304 |       0,421 |
| Abteilwagen III. Klasse |              918 × 306 |       0,423 |
| Abteilwagen IV. Klasse  |              916 × 305 |       0,422 |
| Offener Wagen           |              694 × 231 |       0,320 |
| G10                     |              714 × 238 |       0,329 |

Die Fahrzeuge liegen am kürzesten aktuell verwendeten Fahrzeugmodell bei höchstens 70 px/m zwischen den Puffern. Die größten Einzelbaumvarianten sind mit rund 64–65 px/m bemessen; kleinere Exemplare verwenden dieselbe Quelle. Gebäude und Waldgruppen bleiben unter dieser Zieldichte. Die ausschließlich im Lab verwendeten Baum-Draufsichten sind 576², 448² und 320² groß (9, 7 und 5 m Durchmesser).

Wasserkran und Bekohlung bestehen aus direkt gezeichneten Bauteilen, nicht aus großen zusammengesetzten Bilddateien. Die Bekohlung verwendet sechs gemeinsam geladene, nahtlos wiederholbare 128²-WebPs für jeweils 2 × 2 m Fläche, also 64 px/m. Die drei Bodenatlanten sind jeweils 512² mit 47 unterschiedlichen Masken; ein Feld enthält 64² Nutzpixel für 1 m plus vier Pixel Rand. Die 64²-Mittelkacheln werden wiederholt. Derselbe Bodenbaukasten wird unter Gebäuden, Wasserkran und Bekohlung verwendet.

Seitenporträts und Handbuchdetails sind UI-Abbildungen. Sie behalten ihre eigene, für die Anzeige nötige Auflösung und werden nicht als Karten-Sprites geladen. Die neuen Tafelsprites werden mit transparentem Hintergrund bei 64 px/m exportiert, Handbuchausschnitte mit 256 px/m.

Die Auflösungsprüfung kontrolliert die echten WebP-Dateimaße, die Fahrzeug-Messstrecken, gültige ursprüngliche Ausschnitte und die Lab-Baummaße. Die gemeinsame Browserabnahme prüft Laden, Ersatzdarstellung, Zoom und Richtungen. Die Bodenatlas-Zusammenlegung erhält die decodierte Alphamaske aller ursprünglichen Nachbarschaftsfelder; sie verändert nicht den Metermaßstab.
