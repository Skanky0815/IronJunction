# Geländematerialien – Herkunft und Prompts

Das Gelände mischt fünf kachelbare Materialien über eine Gewichtskarte (`src/rendering/terrain/`). Jede Kachel deckt 8 × 8 m ab und liegt zur Laufzeit mit 512 × 512 px vor (64 px/m) unter `src/rendering/assets/terrain/`.

Acker, Sand (Feldweg, zugleich Höfe und Gleisbett), Kohleschmutz und Uferschlick erzeugt `node scripts/generate-terrain-materials.mjs` deterministisch, ohne Bildgenerator. Das Skript legt zusätzlich einen 2 × 2 gekachelten Prüfbogen in `outputs/terrain/sheet.png` ab. Wiese und Waldboden sind dort nur Platzhalter. Sie sollen durch gemalte Kacheln aus dem Bildgenerator ersetzt werden.

## Aufbereitung gemalter Kacheln

Die Quelle soll quadratisch sein, mindestens 1024 px groß, und 8 × 8 m abbilden. Sie wird so aufbereitet:

1. Nahtlos machen: Bild um die halbe Kantenlänge versetzen und die Kreuznaht überblenden. Danach mit dem 2 × 2-Prüfbogen kontrollieren.
2. Großflächige Helligkeits- und Farbunterschiede herausnehmen (Hochpass mit etwa 1/4 Kantenlänge). Die großräumige Variation übernimmt der Shader, sonst wird die Wiederholung sichtbar.
3. Mittlere Farbe an `TERRAIN_FALLBACK` angleichen, damit Platzhalter und Kachel gleich wirken.
4. Auf 512 × 512 px verkleinern und mit `cwebp -q 86 -m 6 -sharp_yuv` speichern. Der Dateiname bleibt (`meadow.webp`, `forest.webp`), weil die Kachel genau 64 px/m hat.

Die unveränderten Quellen gehören nach `outputs/terrain/` und sind keine Laufzeitassets.

## Wiese

Als Stilreferenz `src/rendering/assets/interlocking-top@0.61x.webp` beilegen.

> Seamless tileable ground texture for a top-down railway strategy game, matching the realistic hand-painted miniature material style of the supplied railway signal-box reference. The reference is STYLE reference only, do not draw any building. The square image shows exactly 8 by 8 metres of a Central European lowland meadow in early summer around 1920, seen perfectly perpendicular from directly above, orthographic, no perspective, no horizon. Short to medium mown pasture grass in muted natural greens with a little warm olive and straw-yellow dry grass mixed in evenly, a sprinkling of clover leaves, very few tiny white and yellow flower heads. Individual grass blades are small, roughly 5 to 15 centimetres long at this scale, densely and evenly distributed. Even overall brightness and colour across the whole tile, no large patches, no bare earth spots, no paths, no stones, no trees, no shadows of objects, no distinctive features that would reveal repetition. Neutral soft diffuse daylight with only very fine blade-level relief. All four edges must tile seamlessly. Elegant realistic hand-painted miniature look, not cartoon, not photo, not vector, not pixel art. No text, no border, no frame. 2048x2048 or as high resolution as supported.

## Waldboden

Als Stilreferenz `src/rendering/assets/interlocking-top@0.61x.webp` beilegen.

> Seamless tileable ground texture for a top-down railway strategy game, matching the realistic hand-painted miniature material style of the supplied railway signal-box reference. The reference is STYLE reference only, do not draw any building. The square image shows exactly 8 by 8 metres of the floor of a Central European mixed beech, oak and spruce forest in summer around 1920, seen perfectly perpendicular from directly above, orthographic, no perspective. Dense layer of brown and russet dry beech and oak leaf litter, individual leaves about 5 to 8 centimetres long at this scale, scattered brown spruce needles, a few small thin twigs, some low soft green moss patches and very few tiny flat seedlings. Muted warm browns with restrained green, evenly distributed. Even overall brightness and colour across the whole tile, no large clearings, no tree trunks, no roots, no logs, no stones, no mushrooms, no puddles, no paths, no cast shadows of trees or sun spots, no distinctive features that would reveal repetition. Neutral soft diffuse light with only fine leaf-level relief and contact shading. All four edges must tile seamlessly. Elegant realistic hand-painted miniature look, not cartoon, not photo, not vector, not pixel art. No text, no border, no frame. 2048x2048 or as high resolution as supported.

## Prüfung

Die Probefläche steht unter `/asset-lab.html?setup=gelaende` neben dem Stellwerk und ist im Katalog unter „Gelände · Probefläche“ zu finden. Fehlt eine Kachel, zeichnet der Shader dieselbe Mischung mit der Ersatzfarbe aus `TERRAIN_FALLBACK`.
