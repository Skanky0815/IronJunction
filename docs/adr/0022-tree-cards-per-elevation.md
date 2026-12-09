# ADR 0022 – Baumkarten je Kameraneigung

Status: angenommen, 2026-12-09.

Bäume sind die einzige große Ausnahme von der Regel, dass Objekte mit Höhe als metrische 3D-Modelle gezeichnet werden: Der Wald besteht aus rund einer Million Bäumen, die als zur Kamera aufgerichtete Bildkarten instanziert gezeichnet werden. Bisher gab es je Vorlage ein einziges Bild, gebacken in der Grundansicht (rund 61° Neigung). Beim Neigen wurde es in der Höhe gestreckt (`vegetationHeight`): Bei der flachsten Neigung von 12° wuchs der Höhenanteil auf mehr als das Fünffache, die von oben gesehene Krone wurde zu senkrechten Streifen gezogen. 3D-Modelle um die Kamera (Option „Bäume“, zwei Detailstufen) lösen das nur im Vordergrund; bei flacher Kamera ist der sichtbare Wald zu groß für Modelle.

Entscheidung:

- **Vier gebackene Neigungen:** Jede Vegetationsvorlage wird in der Grundansicht und 15°, 30° und 45° flacher gebacken (`BAKE_ELEVATIONS`, `VegetationLibrary.prototype(kind, pose, level)`, `withBakeView`), die geneigten Stufen mit 36 statt 64 px je Einheit. Die Abstände sind so gewählt, dass jeder Übergang zwischen zwei 5°-Raststufen der Kamera liegt.
- **Auswahl nach Neigung:** Gezeichnet wird die Stufe, deren Neigung der Kamera am nächsten liegt. Über ±2° um die Mitte zwischen zwei Stufen blendet ein Pixelraster von der einen zur anderen über (`levelShares`), sodass beim Neigen nichts springt und jede Raststellung ein reines Bild zeigt; nicht gezeigte Stufen werden gar nicht gezeichnet (`renderable` bzw. `visible`). Die Höhe der Karte rechnet relativ zur gebackenen Neigung (`cardHeight(elevation, bake)`), bei der eigenen Neigung ist sie 1. Pixi-Waldkarten und Three-Einzelbaumkarten nutzen dieselbe Regel; alle Stufen einer Gruppe teilen einen Standortpuffer, nicht gezeigte Stufen verwirft der Vertex-Shader.
- **Schatten nur aus der Grundansicht:** Nur die Einzelbaumkarten der Grundansicht werfen Schatten, damit kein Baum dreifach wirft.
- **Ausnahme von den Modellregeln:** Die Regeln „keine Auswahl oder Reihenfolge nach Kamerawinkel“ und „kein Zwischenspeichern als Textur“ gelten weiter für alle Modelle. Für Vegetationskarten ist die Auswahl nach Kameraneigung und das Backen je Neigung ausdrücklich erlaubt, weil der Wald nicht als Modell gezeichnet werden kann.

Grenzen: Der Bildspeicher der Baumkarten steigt auf Falkenried von rund 82 MB auf 129 MB (`data-vegetation-texture-bytes`), der Aufbau dauert etwas länger (`data-vegetation-build-ms`). Bei der flachsten Neigung von 12° wird die 16°-Stufe noch um das 1,7-Fache gestreckt. Die Drehung um die Hochachse bleibt ohne eigene Bilder; Karten zeigen aus jeder Richtung dieselbe Ansicht.

Verworfen: Oktaeder-Impostors mit vielen Blickrichtungen und mitgebackenen Normalen. Sie lösen auch die Drehung, kosten aber ein Vielfaches an Bildspeicher und einen eigenen Backweg; drei Neigungen beheben den sichtbaren Fehler. Ebenfalls verworfen: die Streckung nur zu begrenzen. Dann wären ferne Bäume bei flacher Kamera zu niedrig.
