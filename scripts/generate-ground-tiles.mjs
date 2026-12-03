import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';

import {
  groundAtlasLayout,
  groundAtlasMasks,
  groundAtlasIndices,
} from '../src/rendering/ground-atlas-layout.mjs';

const {
  tilePixels: size,
  gutter,
  stride,
  columns,
  width,
  height,
} = groundAtlasLayout;
const output = 'outputs/ground-kit';
const styles = {
  building: [151, 139, 112],
  coal: [101, 96, 81],
  water: [125, 127, 108],
};
const neighbors = [
  [0, -1, 1],
  [1, 0, 2],
  [0, 1, 4],
  [-1, 0, 8],
  [-1, -1, 16],
  [1, -1, 32],
  [1, 1, 64],
  [-1, 1, 128],
];
const pieces = {
  A1: ['outside-nw', 64],
  A2: ['edge-n', 4],
  A3: ['outside-ne', 128],
  B1: ['edge-w', 2],
  B2: ['center', 0],
  B3: ['edge-e', 8],
  C1: ['outside-sw', 32],
  C2: ['edge-s', 1],
  C3: ['outside-se', 16],
  D1: ['inside-nw', 6],
  D2: ['inside-ne', 12],
  D3: ['inside-sw', 3],
  D4: ['inside-se', 9],
};
const hash = (x, y) => {
  let value = Math.imul(x + 137, 374761393) ^ Math.imul(y + 71, 668265263);
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d);
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
};
const wave = (x, y) =>
  Math.sin(x * Math.PI * 2) * Math.cos(y * Math.PI * 4) +
  0.4 * Math.cos((x + y) * Math.PI * 6);
function distance(x, y, mask) {
  let d = 2;
  for (const [nx, ny, bit] of neighbors)
    if (mask & bit) {
      const dx = Math.max(nx - x, 0, x - nx - 1),
        dy = Math.max(ny - y, 0, y - ny - 1);
      d = Math.min(d, Math.hypot(dx, dy));
    }
  return d;
}
function pixels(kind, mask) {
  const data = Buffer.alloc(size * size * 4),
    base = styles[kind];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size,
        v = (y + 0.5) / size,
        n = hash(x, y),
        patch = wave(u, v);
      const d = mask === 0 ? 0 : distance(u, v, mask);
      const reach = 0.68 + 0.09 * patch,
        t = Math.max(0, Math.min(1, 1 - d / reach));
      const alpha = t * t * (3 - 2 * t),
        stone = hash(Math.floor(x / 2), Math.floor(y / 2));
      const grain =
        (n - 0.5) * 15 + patch * 3 + (stone > 0.89 ? (stone - 0.89) * 170 : 0);
      const grass = d > 0.12 && d < 0.7 && patch > 0.25 && n > 0.5;
      const rgb =
        grass && kind !== 'coal'
          ? [111 + grain, 121 + grain, 80 + grain]
          : base.map((c) => c + grain);
      const i = (y * size + x) * 4;
      data[i] = rgb[0];
      data[i + 1] = rgb[1];
      data[i + 2] = rgb[2];
      data[i + 3] = Math.round(alpha * 255);
    }
  return data;
}
function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const label = Buffer.from(type),
    length = Buffer.alloc(4),
    crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  crc.writeUInt32BE(crc32(Buffer.concat([label, data])));
  return Buffer.concat([length, label, data, crc]);
}
function png(path, w, h, data) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(w);
  header.writeUInt32BE(h, 4);
  header[8] = 8;
  header[9] = 6;
  const rows = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++)
    data.copy(rows, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  writeFileSync(
    path,
    Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk('IHDR', header),
      chunk('IDAT', deflateSync(rows)),
      chunk('IEND', Buffer.alloc(0)),
    ]),
  );
}
function webp(path, w, h, data) {
  const temp = 'outputs/ground-working.png';
  png(temp, w, h, data);
  execFileSync('cwebp', [
    '-quiet',
    '-q',
    '86',
    '-alpha_q',
    '100',
    '-m',
    '6',
    '-sharp_yuv',
    temp,
    '-o',
    path,
  ]);
}
mkdirSync(output, { recursive: true });
for (const kind of Object.keys(styles)) {
  mkdirSync(`${output}/${kind}`, { recursive: true });
  const atlas = Buffer.alloc(width * height * 4);
  for (const [index, mask] of groundAtlasMasks.entries()) {
    const tile = pixels(kind, mask),
      ox = (index % columns) * stride,
      oy = Math.floor(index / columns) * stride;
    for (let y = 0; y < stride; y++)
      for (let x = 0; x < stride; x++) {
        const sx = Math.max(0, Math.min(63, x - gutter)),
          sy = Math.max(0, Math.min(63, y - gutter));
        tile.copy(
          atlas,
          ((oy + y) * width + ox + x) * 4,
          (sy * 64 + sx) * 4,
          (sy * 64 + sx) * 4 + 4,
        );
      }
  }
  webp(`src/rendering/assets/ground/${kind}-atlas.webp`, width, height, atlas);
  webp(
    `src/rendering/assets/ground/${kind}-center.webp`,
    64,
    64,
    pixels(kind, 0),
  );
  for (const [id, [name, mask]] of Object.entries(pieces))
    webp(`${output}/${kind}/${id}-${name}.webp`, 64, 64, pixels(kind, mask));
}
mkdirSync(`${output}/atlases`, { recursive: true });
for (const kind of Object.keys(styles))
  for (const part of ['atlas', 'center'])
    copyFileSync(
      `src/rendering/assets/ground/${kind}-${part}.webp`,
      `${output}/atlases/${kind}-${part}.webp`,
    );
writeFileSync(
  `${output}/manifest.json`,
  JSON.stringify(
    {
      pixelsPerMeter: 64,
      tileMeters: 1,
      anchor: 'top-left',
      projection:
        'orthographic top-down; rotate the assembled base with its object',
      shadow: false,
      atlas: {
        width,
        height,
        columns,
        stride,
        gutter,
        tilePixels: size,
        masks: groundAtlasMasks,
        indicesByMask: groundAtlasIndices,
      },
      neighborBits: { N: 1, E: 2, S: 4, W: 8, NW: 16, NE: 32, SE: 64, SW: 128 },
      pieces,
      styles: Object.keys(styles),
    },
    null,
    2,
  ),
);
writeFileSync(
  `${output}/README.md`,
  '# Bodenbaukasten\n\n1 Kachel = 1 × 1 Meter = 64 × 64 Pixel. Transparente WebP, ohne Bodenschatten.\n\nA1–C3 bilden eine 3×3-Matrix: Ecken außen, vier Ränder, B2 als voll deckende Mitte. D1–D4 sind Innenecken (NW, NE, SW, SE). Helle Flächen: building; Kohlestaub: coal; feuchter Kies: water.\n\nKacheln ohne Abstand auf ganzzahlige Meterkoordinaten setzen. Die Mittelkacheln füllen den Baugrund; Randkacheln liegen außen daneben, nicht über der Mitte. An L-förmigen Flächen Innenecken verwenden. Ein einzelnes 1-m-Feld benötigt außerdem vier Rand- und vier Eckfelder. Bei schmalen oder komplexen Formen verwendet das Spiel automatisch kombinierte Nachbarschaftsmasken aus dem vollständigen Atlas. Keine Randkacheln mehrfach übereinanderlegen.\n\nErst den Boden zusammensetzen, dann das Gebäudebild darüberlegen. Gebäudeanker und Maßstab beibehalten; die gesamte Basis gemeinsam drehen. Materialien nicht innerhalb derselben Basis mischen. Die Mitte ist nahtlos wiederholbar; der Bildrand der äußeren Teile läuft transparent aus.\n\nDer Generator scripts/generate-ground-tiles.mjs im Spielrepository erzeugt dieselben Dateien deterministisch. Die 256 Nachbarschaftsmasken teilen sich 47 geometrisch unterschiedliche Atlasfelder auf 512 × 512 Pixeln. Diagonalnachbarn entfallen, sobald ein angrenzender gerader Nachbar dieselbe Fläche abdeckt. Atlaspositionen, Maßstab, kanonische Masken und die Zuordnung aller Originalmasken stehen in manifest.json.\n',
);
