import { GT44 } from '../shared/gt44-geometry';
import { GT44_PAINT as b, linedPanel } from './gt44-paint';
import { point as p, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { part, sides } from './gt44-gear';

const { black, green } = b;
const paint = 'locomotivePaint';
function windowFrame(s: number, x: number) {
  const y = s * 1.44;
  return [
    box(x, y - 0.017, 2.77, 0.54, 0.034, 0.73, b.glass, 'windowGlass'),
    ...[x - 0.035, x + 0.54].map((u) =>
      box(u, y - 0.064, 2.73, 0.035, 0.128, 0.81, b.wood, 'cabWood'),
    ),
    ...[2.73, 3.5].map((z) =>
      box(x, y - 0.064, z, 0.54, 0.128, 0.04, b.wood, 'cabWood'),
    ),
  ];
}
function entry(s: number) {
  const at = (x: number, z: number) => p(x, s * 1.527, z);
  return part('entry:' + s, [
    ...[-5.34, -4.62].flatMap((x) => [
      tube(at(x, 0.36), at(x, 3.04), 0.023, black),
      tube(at(x, 3.04), p(x, s * 1.47, 3.04), 0.022, black),
      tube(at(x, 1.51), p(x, s * 1.44, 1.51), 0.025, b.iron),
    ]),
    ...[0.36, 0.73, 1.1, 1.47].map((z) =>
      box(-5.36, s * 1.42 - 0.145, z, 0.76, 0.29, 0.048, black, 'iron'),
    ),
    tube(at(-5.27, 2.51), at(-5.11, 2.51), 0.026, b.gold),
    tube(at(-5.25, 2.51), p(-5.25, s * 1.48, 2.51), 0.03, b.gold),
  ]);
}
function cabSide(s: number) {
  const y = s * 1.44;
  return part('cab:side:' + s, [
    box(-6.14, y - 0.05, 1.47, 2.9, 0.1, 1.3, green, paint),
    box(-6.14, y - 0.05, 3.5, 2.9, 0.1, 0.31, green, paint),
    box(-6.14, y - 0.05, 2.77, 0.89, 0.1, 0.73, green, paint),
    box(-4.71, y - 0.05, 2.77, 0.18, 0.1, 0.73, green, paint),
    box(-3.99, y - 0.05, 2.77, 0.75, 0.1, 0.73, green, paint),
    ...windowFrame(s, -5.25),
    ...windowFrame(s, -4.53),
    ...linedPanel(s * 1.494, -6.14, -5.34, 1.47, 3.79),
    ...linedPanel(s * 1.494, -5.34, -4.62, 1.47, 3.79, 0.035),
    ...linedPanel(s * 1.494, -4.62, -3.24, 1.47, 3.79),
    tube(p(-6.08, s * 1.509, 2.68), p(-3.29, s * 1.509, 2.68), 0.019, b.steel),
    box(-4.33, s * 1.504 - 0.014, 2.085, 0.8, 0.028, 0.19, b.gold),
    box(-4.315, s * 1.523 - 0.005, 2.1, 0.77, 0.01, 0.16, black),
    box(-6.0, s * 1.508 - 0.014, 2.33, 0.52, 0.028, 0.202, b.gold),
    box(-5.98, s * 1.526 - 0.009, 2.35, 0.48, 0.018, 0.162, black),
  ]);
}
const arch = (x: number, i: number) => p(x, i * 0.31, 4.35 - 0.022 * i * i);
function gable(x: number, i: number) {
  const points = [arch(x, i), arch(x, i + 1)];
  if (i < 4) points.push(p(x, (i + 1) * 0.31, 3.8));
  if (i > -5) points.push(p(x, i * 0.31, 3.8));
  return surface(x === -6.14 ? points : points.reverse(), green, paint);
}
function roofSheets() {
  return Array.from({ length: 10 }, (_, i) => i - 5).flatMap((i) => [
    surface(
      [arch(-6.27, i), arch(-3.08, i), arch(-3.08, i + 1), arch(-6.27, i + 1)],
      b.roof,
      'cabMetal',
    ),
    ...[-6.27, -5.53, -4.67, -3.82, -3.08].map((x) =>
      tube(arch(x, i), arch(x, i + 1), 0.021, b.rim),
    ),
    ...[-6.14, -3.24].map((x) => gable(x, i)),
  ]);
}
function roof() {
  return part('roof', [
    ...roofSheets(),
    ...sides.map((s) =>
      tube(arch(-6.27, s * 5), arch(-3.08, s * 5), 0.023, black),
    ),
    box(-4.62, -0.52, 4.27, 0.96, 1.04, 0.13, b.iron),
    box(-4.68, -0.59, 4.4, 1.08, 1.18, 0.05, b.roof, 'cabMetal'),
  ]);
}
function ovalRings(x: number, end: number, s: number) {
  const ring = (width: number, height: number, depth: number) =>
    Array.from({ length: 20 }, (_, i) => {
      const a = (end * i * Math.PI) / 10;
      return p(
        x + end * depth,
        s * 1.065 + width * Math.cos(a),
        3.57 + height * Math.sin(a),
      );
    });
  return {
    base: ring(0.253, 0.358, 0),
    rim: ring(0.24, 0.348, 0.052),
    lip: ring(0.206, 0.309, 0.053),
    glass: ring(0.19, 0.294, 0.014),
  };
}
function ovalWindow(x: number, end: number, s: number) {
  const { base, rim, lip, glass } = ovalRings(x, end, s);
  return [
    surface(glass, b.glass, 'windowGlass'),
    ...base.flatMap((v, i) => {
      const j = (i + 1) % base.length;
      return [
        surface([v, base[j], rim[j], rim[i]], black, paint),
        surface([rim[i], rim[j], lip[j], lip[i]], b.wood, 'cabWood'),
        surface([lip[i], lip[j], glass[j], glass[i]], b.iron),
      ];
    }),
    box(
      x + (end < 0 ? -0.13 : 0),
      s * 1.065 - 0.218,
      3.206,
      0.13,
      0.436,
      0.049,
      black,
      paint,
    ),
  ];
}
function cabEnd(x: number, end: number) {
  const face = x + (end > 0 ? 0.075 : 0);
  return part('cab:end:' + x, [
    box(x, -1.39, 1.47, 0.075, 2.78, 2.33, green, paint),
    ...sides.flatMap((s) => ovalWindow(face, end, s)),
  ]);
}
function rearFittings() {
  const at = (y: number, z: number) => p(-7.875, y, z);
  return [
    ...[-1.15, -0.74].map((y) =>
      tube(at(y, 1.48), at(y, GT44.coverZ(-7.81)), 0.023, black),
    ),
    ...[1.73, 2.07, 2.41, 2.75, 3.035].map((z) =>
      tube(at(-1.15, z), at(-0.74, z), 0.025, b.iron),
    ),
    box(-7.99, -0.69, 2.13, 0.18, 1.98, 0.048, green, paint),
    ...[-0.58, 1.14].map((y) =>
      tube(p(-7.82, y, 1.95), p(-7.96, y, 2.13), 0.026, black),
    ),
    box(-7.844, -0.39, 2.38, 0.034, 0.78, 0.29, b.gold),
    box(-7.86, -0.369, 2.4, 0.018, 0.738, 0.25, black),
  ];
}
function railing() {
  const top = (y: number) => p(-7.88, y, GT44.coverZ(-7.78) + 0.533);
  return part('coal-rail', [
    tube(top(-1.39), top(1.39), 0.023, black),
    ...[-1.39, -0.46, 0.46, 1.39].map((y) =>
      tube(p(-7.78, y, GT44.coverZ(-7.78)), top(y), 0.019, black),
    ),
  ]);
}
function slopingPanel(
  x: number,
  y: number,
  length: number,
  width: number,
  top: number,
  depth: number,
  metal = false,
) {
  const corners = [
    [x, y],
    [x + length, y],
    [x + length, y + width],
    [x, y + width],
  ];
  const upper = corners.map(([u, v]) => p(u, v, GT44.coverZ(u) + top));
  const lower = upper.map((q) => ({
    ...q,
    z: depth === 0 ? 1.47 : q.z - depth,
  }));
  const color = metal ? black : green;
  const material = metal ? 'cabMetal' : paint;
  return [
    surface(upper, color, material),
    ...lower.map((q, i) => {
      const j = (i + 1) % 4;
      return surface([q, lower[j], upper[j], upper[i]], color, material);
    }),
  ];
}
function bunkerLining(s: number) {
  const slope = (q: Vec3) => ({
    ...q,
    z: q.z + ((GT44.coverZ(q.x) - 3.232) * (q.z - 1.47)) / 1.71,
  });
  return linedPanel(s * 1.459, -7.81, -6.14, 1.47, 3.18).map((q) =>
    q.kind === 'surface'
      ? { ...q, points: q.points.map(slope) }
      : { ...q, from: slope(q.from), to: slope(q.to) },
  );
}
function lid(s: number, opening: number) {
  const panel = closedLid(s);
  if (!opening) return panel;
  const x = GT44.lid(s).x - 0.74,
    z = GT44.coverZ(x) + 0.055;
  const angle = opening * 1.28;
  const swing = (q: Vec3) =>
    p(
      x + (q.x - x) * Math.cos(angle) - (q.z - z) * Math.sin(angle),
      q.y,
      z + (q.x - x) * Math.sin(angle) + (q.z - z) * Math.cos(angle),
    );
  return {
    ...panel,
    shapes: panel.shapes.map((q) => {
      if (q.kind === 'surface') return { ...q, points: q.points.map(swing) };
      if (q.kind === 'tube')
        return { ...q, from: swing(q.from), to: swing(q.to) };
      return q;
    }),
  };
}
function closedLid(s: number) {
  const { x, y } = GT44.lid(s);
  const at = (u: number, v: number, h = 0) =>
    p(x + u, y + s * v, GT44.coverZ(x + u) + 0.055 + h);
  return part('coal-lid:' + s, [
    ...slopingPanel(x - 0.736, y - 0.438, 1.472, 0.876, 0.055, 0.055, true),
    ...sides.flatMap((k) => [
      tube(
        at(-0.74, k * 0.26 - 0.075),
        at(-0.74, k * 0.26 + 0.075),
        0.033,
        b.iron,
      ),
      tube(at(0.39, k * 0.115), at(0.39, k * 0.115, 0.061), 0.016, b.iron),
    ]),
    tube(at(0.39, -0.115, 0.061), at(0.39, 0.115, 0.061), 0.016, b.iron),
    tube(at(-0.67, 0.4), at(0.68, 0.4), 0.014, b.iron),
  ]);
}
function cover() {
  return part('coal', [
    ...slopingPanel(-7.84, -1.47, 1.7, 2.94, 0, 0.052),
    ...sides.map((s) =>
      tube(
        p(-7.8, s * 0.49, GT44.coverZ(-7.8)),
        p(-6.15, s * 0.49, GT44.coverZ(-6.15)),
        0.017,
        black,
      ),
    ),
  ]);
}
function bunker() {
  return part('bunker', [
    ...slopingPanel(-7.81, -1.455, 1.67, 2.91, -0.052, 0),
    ...rearFittings(),
    ...sides.flatMap((s) => [
      ...bunkerLining(s),
      tube(p(-7.51, s * 0.96, 0.82), p(-6.66, s * 0.96, 0.82), 0.23, black),
      ...[-7.41, -6.76].map((x) =>
        box(x, s * 0.96 - 0.056, 0.93, 0.098, 0.112, 0.46, b.iron),
      ),
    ]),
  ]);
}
export function gt44Cab(coal = 0) {
  return [
    roof(),
    cabEnd(-6.14, -1),
    cabEnd(-3.315, 1),
    bunker(),
    railing(),
    cover(),
    ...sides.map((s) => lid(s, coal)),
    ...sides.flatMap((s) => [cabSide(s), entry(s)]),
  ];
}
