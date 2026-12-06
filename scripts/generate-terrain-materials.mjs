import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';

const SIZE = 512;
const PX = 64;
const output = 'src/rendering/assets/terrain';
const LIGHT = (() => {
  const l = [-0.4, -0.5, 0.76],
    n = Math.hypot(...l);
  return l.map((v) => v / n);
})();

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (x, y, s) => {
  let v =
    Math.imul(x + 137 + s * 911, 374761393) ^ Math.imul(y + 71, 668265263);
  v = Math.imul(v ^ (v >>> 16), 0x7feb352d);
  v = Math.imul(v ^ (v >>> 15), 0x846ca68b);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
};
const smooth = (t) => t * t * (3 - 2 * t);
function valueNoise(x, y, period, seed) {
  const fx = (x / SIZE) * period,
    fy = (y / SIZE) * period;
  const ix = Math.floor(fx),
    iy = Math.floor(fy),
    tx = smooth(fx - ix),
    ty = smooth(fy - iy);
  const at = (i, j) =>
    hash(
      ((i % period) + period) % period,
      ((j % period) + period) % period,
      seed,
    );
  const a = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * tx,
    b = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * tx;
  return a + (b - a) * ty;
}
function fbm(x, y, period, octaves, seed) {
  let sum = 0,
    amp = 1,
    total = 0;
  for (let o = 0; o < octaves; o++) {
    sum += valueNoise(x, y, period << o, seed + o) * amp;
    total += amp;
    amp *= 0.5;
  }
  return sum / total;
}

function surface() {
  return {
    color: new Float32Array(SIZE * SIZE * 3),
    height: new Float32Array(SIZE * SIZE),
  };
}
const wrap = (v) => ((Math.round(v) % SIZE) + SIZE) % SIZE;
function fillBase(s, colorAt, heightAt) {
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x,
        c = colorAt(x, y);
      s.color.set(c, i * 3);
      s.height[i] = heightAt(x, y);
    }
}
function plot(s, x, y, color, height, alpha = 1) {
  const i = wrap(y) * SIZE + wrap(x);
  for (let k = 0; k < 3; k++)
    s.color[i * 3 + k] += (color[k] - s.color[i * 3 + k]) * alpha;
  s.height[i] = Math.max(s.height[i], height);
}
function stroke(s, x, y, angle, length, width, color, rise) {
  const steps = Math.ceil(length * 2),
    dx = Math.cos(angle),
    dy = Math.sin(angle);
  for (let t = 0; t <= steps; t++) {
    const f = t / steps,
      px = x + dx * length * f,
      py = y + dy * length * f,
      shade = color.map((c) => c * (0.82 + 0.36 * f));
    for (let w = -width / 2; w <= width / 2; w += 0.7)
      plot(s, px - dy * w, py + dx * w, shade, rise * (0.4 + f), 0.85);
  }
}
function blob(s, x, y, rx, ry, angle, color, rise, dome = true) {
  const r = Math.ceil(Math.max(rx, ry)) + 1,
    c = Math.cos(angle),
    sn = Math.sin(angle);
  for (let j = -r; j <= r; j++)
    for (let i = -r; i <= r; i++) {
      const u = (i * c + j * sn) / rx,
        v = (-i * sn + j * c) / ry,
        d = u * u + v * v;
      if (d > 1) continue;
      const h = dome ? Math.sqrt(1 - d) : 1;
      plot(s, x + i, y + j, color, rise * h, d > 0.8 ? 0.6 : 1);
    }
}
const jitter = (c, r, amount) => c.map((v) => v * (1 + (r() - 0.5) * amount));

function shade(s, relief) {
  const out = Buffer.alloc(SIZE * SIZE * 4);
  const h = (x, y) => s.height[wrap(y) * SIZE + wrap(x)];
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const gx = (h(x + 1, y) - h(x - 1, y)) * relief,
        gy = (h(x, y + 1) - h(x, y - 1)) * relief,
        n = Math.hypot(gx, gy, 1);
      const d = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / n / LIGHT[2],
        f = Math.min(1.35, Math.max(0.55, d)),
        i = y * SIZE + x;
      for (let k = 0; k < 3; k++)
        out[i * 4 + k] = Math.max(0, Math.min(255, s.color[i * 3 + k] * f));
      out[i * 4 + 3] = 255;
    }
  return out;
}

function meadow() {
  const s = surface(),
    r = rng(11);
  fillBase(
    s,
    (x, y) => {
      const n = fbm(x, y, 4, 4, 3),
        dry = fbm(x, y, 8, 3, 9);
      return [78 + 30 * n + 26 * dry, 104 + 26 * n + 10 * dry, 52 + 12 * n];
    },
    () => 0,
  );
  for (let k = 0; k < 1400; k++)
    blob(
      s,
      r() * SIZE,
      r() * SIZE,
      1 + r() * 2,
      1 + r() * 2,
      0,
      [96, 84, 56],
      0.1,
      false,
    );
  const greens = [
    [86, 118, 52],
    [104, 132, 58],
    [124, 140, 70],
    [70, 98, 46],
    [146, 146, 88],
  ];
  for (let k = 0; k < 52000; k++) {
    const x = r() * SIZE,
      y = r() * SIZE,
      dry = fbm(x, y, 8, 3, 9),
      base = greens[Math.floor(r() * greens.length)],
      color = jitter(dry > 0.62 && r() < 0.5 ? [150, 142, 86] : base, r, 0.18);
    stroke(
      s,
      x,
      y,
      r() * Math.PI * 2,
      3 + r() * 6,
      1 + r() * 0.6,
      color,
      1 + r(),
    );
  }
  for (let k = 0; k < 260; k++) {
    const x = r() * SIZE,
      y = r() * SIZE,
      flower = r() < 0.5 ? [228, 224, 206] : [222, 196, 84];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      blob(
        s,
        x + Math.cos(a) * 1.2,
        y + Math.sin(a) * 1.2,
        1,
        1,
        0,
        flower,
        2.4,
      );
    }
  }
  return shade(s, 0.9);
}

function field() {
  const s = surface(),
    r = rng(23),
    spacing = SIZE / 16;
  fillBase(
    s,
    (x, y) => {
      const ridge =
          0.5 +
          0.5 *
            Math.cos(((x + 6 * fbm(x, y, 4, 2, 5)) / spacing) * Math.PI * 2),
        n = fbm(x, y, 8, 4, 7);
      return [
        86 + 34 * ridge + 18 * n,
        66 + 24 * ridge + 12 * n,
        46 + 14 * ridge + 8 * n,
      ];
    },
    (x, y) =>
      4 * Math.cos(((x + 6 * fbm(x, y, 4, 2, 5)) / spacing) * Math.PI * 2) +
      3 * fbm(x, y, 32, 3, 13),
  );
  for (let k = 0; k < 9000; k++)
    blob(
      s,
      r() * SIZE,
      r() * SIZE,
      1 + r() * 2.5,
      1 + r() * 2,
      r() * 3,
      jitter([112, 88, 62], r, 0.25),
      5 + r() * 2,
    );
  for (let k = 0; k < 2600; k++)
    stroke(
      s,
      r() * SIZE,
      r() * SIZE,
      Math.PI / 2 + (r() - 0.5) * 1.2,
      3 + r() * 5,
      0.8,
      jitter([178, 158, 104], r, 0.15),
      6,
    );
  return shade(s, 0.55);
}

function pebbles(s, r, count, sizes, palette, rise) {
  for (let k = 0; k < count; k++) {
    const rx = sizes[0] + r() * (sizes[1] - sizes[0]);
    blob(
      s,
      r() * SIZE,
      r() * SIZE,
      rx,
      rx * (0.6 + r() * 0.4),
      r() * 3,
      jitter(palette[Math.floor(r() * palette.length)], r, 0.16),
      rise * rx,
    );
  }
}

function track() {
  const s = surface(),
    r = rng(41);
  fillBase(
    s,
    (x, y) => {
      const n = fbm(x, y, 4, 5, 29),
        wet = fbm(x, y, 2, 3, 31);
      return [
        136 + 28 * n - 22 * wet,
        118 + 22 * n - 18 * wet,
        88 + 16 * n - 12 * wet,
      ];
    },
    (x, y) => 3 * fbm(x, y, 16, 4, 33),
  );
  for (let k = 0; k < 60000; k++)
    plot(s, r() * SIZE, r() * SIZE, jitter([118, 102, 78], r, 0.4), 0.3, 0.5);
  pebbles(
    s,
    r,
    1600,
    [0.8, 2.6],
    [
      [158, 150, 134],
      [128, 118, 102],
      [176, 162, 132],
    ],
    1,
  );
  for (let k = 0; k < 900; k++)
    stroke(
      s,
      r() * SIZE,
      r() * SIZE,
      r() * Math.PI * 2,
      2 + r() * 4,
      1,
      jitter([102, 120, 60], r, 0.2),
      1,
    );
  return shade(s, 0.6);
}

function forest() {
  const s = surface(),
    r = rng(53);
  fillBase(
    s,
    (x, y) => {
      const n = fbm(x, y, 4, 4, 41);
      return [72 + 24 * n, 56 + 18 * n, 38 + 12 * n];
    },
    () => 0,
  );
  for (let k = 0; k < 160; k++) {
    const x = r() * SIZE,
      y = r() * SIZE,
      rad = 8 + r() * 26;
    for (let m = 0; m < rad * 6; m++) {
      const a = r() * Math.PI * 2,
        d = Math.sqrt(r()) * rad;
      blob(
        s,
        x + Math.cos(a) * d,
        y + Math.sin(a) * d,
        1.5,
        1.5,
        0,
        jitter([78, 98, 46], r, 0.2),
        1.2,
      );
    }
  }
  const leaves = [
    [128, 82, 42],
    [150, 104, 52],
    [104, 70, 40],
    [166, 128, 70],
    [92, 62, 38],
  ];
  for (let k = 0; k < 14000; k++)
    blob(
      s,
      r() * SIZE,
      r() * SIZE,
      2.4 + r() * 2.4,
      1.3 + r() * 1.2,
      r() * Math.PI,
      jitter(leaves[Math.floor(r() * leaves.length)], r, 0.2),
      1.6 + r(),
    );
  for (let k = 0; k < 9000; k++)
    stroke(
      s,
      r() * SIZE,
      r() * SIZE,
      r() * Math.PI * 2,
      3 + r() * 3,
      0.8,
      jitter([118, 84, 52], r, 0.2),
      3,
    );
  for (let k = 0; k < 120; k++)
    stroke(
      s,
      r() * SIZE,
      r() * SIZE,
      r() * Math.PI * 2,
      14 + r() * 30,
      1.5 + r() * 2,
      jitter([96, 78, 58], r, 0.15),
      5,
    );
  return shade(s, 0.65);
}

function coal() {
  const s = surface(),
    r = rng(79);
  fillBase(
    s,
    (x, y) => {
      const n = fbm(x, y, 4, 5, 61),
        sand = Math.max(0, fbm(x, y, 4, 3, 63) - 0.55) * 2.2;
      return [
        52 + 20 * n + 70 * sand,
        49 + 18 * n + 60 * sand,
        45 + 14 * n + 42 * sand,
      ];
    },
    (x, y) => 2.5 * fbm(x, y, 32, 3, 65),
  );
  for (let k = 0; k < 120000; k++)
    plot(s, r() * SIZE, r() * SIZE, jitter([34, 33, 32], r, 0.5), 0.5, 0.6);
  pebbles(
    s,
    r,
    5200,
    [0.7, 1.8],
    [
      [28, 27, 27],
      [40, 38, 36],
      [22, 22, 23],
    ],
    1.4,
  );
  pebbles(
    s,
    r,
    900,
    [2, 4.5],
    [
      [30, 29, 29],
      [44, 42, 40],
      [26, 26, 27],
    ],
    1.3,
  );
  pebbles(
    s,
    r,
    500,
    [0.8, 2],
    [
      [104, 86, 74],
      [92, 90, 86],
      [120, 104, 88],
    ],
    1,
  );
  return shade(s, 1.1);
}

function mud() {
  const s = surface(),
    r = rng(67);
  fillBase(
    s,
    (x, y) => {
      const n = fbm(x, y, 4, 5, 51),
        wet = fbm(x, y, 4, 3, 53),
        silt = Math.max(0, fbm(x, y, 8, 3, 57) - 0.6) * 2;
      return [
        82 + 22 * n - 18 * wet + 40 * silt,
        74 + 18 * n - 14 * wet + 34 * silt,
        58 + 12 * n - 8 * wet + 22 * silt,
      ];
    },
    (x, y) => 3 * fbm(x, y, 16, 4, 55),
  );
  for (let k = 0; k < 40000; k++)
    plot(s, r() * SIZE, r() * SIZE, jitter([70, 62, 50], r, 0.4), 0.3, 0.4);
  pebbles(
    s,
    r,
    900,
    [0.8, 2.4],
    [
      [118, 110, 96],
      [96, 90, 78],
      [136, 128, 112],
    ],
    1,
  );
  for (let k = 0; k < 500; k++)
    stroke(
      s,
      r() * SIZE,
      r() * SIZE,
      r() * Math.PI * 2,
      3 + r() * 5,
      0.9,
      jitter([88, 104, 58], r, 0.2),
      1,
    );
  return shade(s, 0.55);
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
function png(path, data, w = SIZE, h = SIZE) {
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

const materials = { meadow, field, track, forest, coal, mud };
const only = process.argv.slice(2);
mkdirSync(output, { recursive: true });
mkdirSync('outputs/terrain', { recursive: true });
const tiles = [];
for (const [name, make] of Object.entries(materials)) {
  if (only.length && !only.includes(name)) continue;
  const temp = `outputs/terrain/${name}.png`,
    pixels = make();
  tiles.push(pixels);
  png(temp, pixels);
  execFileSync('cwebp', [
    '-quiet',
    '-q',
    '86',
    '-m',
    '6',
    '-sharp_yuv',
    temp,
    '-o',
    `${output}/${name}.webp`,
  ]);
  console.log(`${name}: ${SIZE}px = ${SIZE / PX} m`);
}

const columns = 3,
  rows = Math.ceil(tiles.length / columns),
  sheet = Buffer.alloc(columns * 2 * SIZE * rows * 2 * SIZE * 4),
  stride = columns * 2 * SIZE;
tiles.forEach((tile, n) => {
  const ox = (n % columns) * 2 * SIZE,
    oy = Math.floor(n / columns) * 2 * SIZE;
  for (let y = 0; y < 2 * SIZE; y++)
    for (let x = 0; x < 2 * SIZE; x++)
      tile.copy(
        sheet,
        ((oy + y) * stride + ox + x) * 4,
        ((y % SIZE) * SIZE + (x % SIZE)) * 4,
        ((y % SIZE) * SIZE + (x % SIZE)) * 4 + 4,
      );
});
png('outputs/terrain/sheet.png', sheet, stride, rows * 2 * SIZE);
