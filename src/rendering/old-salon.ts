import {
  salonChairs,
  saloons,
  type Saloon,
} from '../shared/three-axle-coaches';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { pane } from './bay-express';
import { expressPart } from './express-coach-spec';
import { expressAnchors } from './express-coach-anchors';
import { coachLayoutParts } from './express-coach-layout';
import { expressFrame } from './express-coach-frame';
import { fixedAxle } from './sax-early';
import { salonDoor, sideSteps, platformWall, lookout } from './old-salon-ends';
import { brakeCabGlass } from './brake-cab-interior';
import { createLegends, wallSpec } from './lettering/lettering';
import type { Container } from './scene';

const green = 0x304c40,
  iron = 0x252928,
  gilt = 0xc9a55e,
  wood = 0x7d5032,
  felt = 0x99978c;
const sides = [-1, 1];
export function salonParts(k: Saloon): Part[] {
  const { length, pivot } = saloons[k],
    short = k === 'old91';
  const end = short ? 5.35 : 5.75,
    left = short ? -4.49 : -end;
  const gear = expressFrame(false, true, false).filter((x) =>
    x.id.startsWith('express:buffer-beam:'),
  );
  return [
    { id: 'express', origin: p(), shapes: [], anchors: expressAnchors(k) },
    ...coachLayoutParts(length, gear),
    ...(short ? [] : sides.flatMap((d) => sides.map((s) => salonDoor(d, s)))),
    ...[-1, 0, 1].flatMap((i) => fixedAxle(i, pivot)),
    expressPart('floor', [
      ...frame(short, end),
      tube(p(-2.87, 0, 0.8), p(-0.68, 0, 0.8), 0.24, iron),
    ]),
    ...sides.flatMap((s) => [
      expressPart('wall:' + s, sidePanel(k, s, left, end)),
      expressPart('end-wall:' + s, endWall(k, s, s < 0 ? left : end)),
    ]),
    expressPart('roof', roof(short, end)),
    expressPart('interior', rooms(short)),
    ...salonChairs(short).map((args, i) =>
      expressPart('salon-chair:' + i, chair(...args)),
    ),
    ...(short ? lookout(left) : []),
  ];
}
function frame(short: boolean, end: number) {
  const w = short ? 1.3 : 1.45;
  return [
    box(-end, -w, 1.22, 2 * end, 2 * w, 0.08, iron),
    ...sides.flatMap((s) => [
      box(-end, s * 1.04 - 0.07, 1.03, 2 * end, 0.14, 0.21, iron),
      box(-end, s * (w - 0.045) - 0.04, 1.12, 2 * end, 0.08, 0.105, iron),
      ...(short
        ? sideSteps(-4.91, s)
        : sides.flatMap((d) => sideSteps(d * 4.46, s))),
    ]),
  ];
}
function flank(k: Saloon, s: number, l: number, r: number) {
  const short = k === 'old91',
    y = s * (short ? 1.3 : 1.45),
    h = short ? 3.29 : 3.46;
  const panel = (a: number, b: number, z: number, d: number) =>
    box(a, y - s * 0.04 - 0.04, z, b - a, 0.08, d, green, 'coachPaint');
  let edge = l;
  const windows = saloons[k].centers.flatMap((x, i) => {
    if (x < l || x > r) return [];
    const wc = short ? i === 2 : (i === 1 && s < 0) || (i === 0 && s > 0);
    const outer = !short && (i === 0 || i === 8);
    const w = wc ? 0.45 : outer ? 0.52 : i < 3 ? 0.69 : 0.89;
    const post = panel(edge, x - w / 2, 2.09, 0.97);
    edge = x + w / 2;
    return [post, ...pane(x, w, y, 2.09, 3.06, wc, wood)];
  });
  return [
    panel(l, r, 1.3, 0.79),
    panel(l, r, 3.06, h - 3.06),
    ...windows,
    panel(edge, r, 2.09, 0.97),
    ...[1.4, 2.015, h - 0.07].map((z) =>
      box(l, y + s * 0.012 - 0.008, z, r - l, 0.016, 0.018, gilt),
    ),
  ];
}
function sidePanel(k: Saloon, s: number, l: number, r: number) {
  if (k === 'old91') return flank(k, s, l, r);
  return [
    ...flank(k, s, l, -4.86),
    ...flank(k, s, -4.06, 4.06),
    ...flank(k, s, 4.86, r),
    ...sides.flatMap((d) => [
      box(d * 4.46 - 0.4, s * 1.39 - 0.06, 3.23, 0.8, 0.12, 0.23, green),
      ...[4.06, 4.86].map((x) =>
        box(d * x - 0.017, s * 1.375 - 0.075, 1.3, 0.034, 0.15, 1.93, green),
      ),
    ]),
  ];
}
function endWall(k: Saloon, s: number, x: number) {
  const at = x - (s > 0 ? 0.08 : 0);
  if (k === 'old90')
    return [box(at, -1.37, 1.3, 0.08, 2.74, 2.16, green, 'coachPaint')];
  if (s < 0) return platformWall(x);
  return [
    box(at, -1.22, 1.3, 0.08, 2.44, 0.78, green),
    box(at, -1.22, 3.06, 0.08, 2.44, 0.24, green),
    ...[-1.22, -0.42, 0.38, 1.18].map((y) =>
      box(at, y, 2.08, 0.08, 0.04, 0.98, wood),
    ),
    ...[-1.18, -0.38, 0.42].flatMap((y) =>
      brakeCabGlass(p(x, y, 2.08), 0.76, 0.98, 'x'),
    ),
  ];
}
function arch(left: number, end: number, w: number, z: number, rise: number) {
  const row = (x: number) =>
    Array.from({ length: 13 }, (_, i) =>
      p(x, (w * (i - 6)) / 6, z + rise * (1 - ((i - 6) / 6) ** 2)),
    );
  const a = row(left),
    b = row(end);
  return [
    ...a
      .slice(1)
      .map((q, i) => surface([a[i], b[i], b[i + 1], q], felt, 'wagonRoof')),
    ...[a, b].map((points) => surface(points, green, 'coachPaint')),
  ];
}
function roof(short: boolean, end: number) {
  const z = short ? 3.29 : 3.46,
    top = short ? 3.512 : 3.78,
    l = end - (short ? 1.14 : 0.36);
  return [
    ...arch(
      short ? -4.485 : -end - 0.08,
      end + 0.08,
      short ? 1.37 : 1.52,
      z,
      top - z,
    ),
    ...clerestory(short, l, top),
  ];
}
function clerestory(short: boolean, l: number, top: number) {
  const n = short ? 9 : 11,
    step = (2 * l) / n;
  return [
    ...arch(-l - 0.05, l + 0.05, 0.63, top + 0.155, short ? 0.138 : 0.077),
    ...sides.map((s) =>
      box(-l, s * 0.55 - 0.02, top - 0.08, 2 * l, 0.04, 0.235, green),
    ),
    ...sides.map((s) =>
      box(s * l - 0.02, -0.57, top - 0.08, 0.04, 1.14, 0.235, green),
    ),
    ...sides.flatMap((s) =>
      Array.from({ length: n }, (_, i) =>
        box(
          -l + i * step + 0.08,
          s * 0.574 - 0.01,
          top - 0.012,
          step - 0.16,
          0.02,
          0.128,
          0x505c5b,
        ),
      ),
    ),
    ...[-2.8, 0, 2.8].map((x) =>
      tube(p(x, 0, top + 0.15), p(x, 0, top + 0.31), 0.067, iron),
    ),
  ];
}
function chair(x: number, y: number, d: number) {
  return [
    box(x - 0.26, y - 0.29, 1.31, 0.52, 0.58, 0.34, wood),
    box(x - 0.29, y - 0.32, 1.65, 0.58, 0.64, 0.12, 0x792e2a),
    box(x + d * 0.25 - 0.055, y - 0.32, 1.77, 0.11, 0.64, 0.55, 0x792e2a),
  ];
}
function rooms(short: boolean) {
  const center = short ? 1.75 : 2.12;
  const walls = short ? [-2.41, -1.46, 0.6, 2.91] : [-3.73, -2.02, 0.16, 3.94];
  return [
    ...walls.map((x) => box(x, -1.22, 1.3, 0.05, 1.76, 1.87, wood)),

    box(center - 0.06, -0.06, 1.3, 0.12, 0.12, 0.73, wood),
    box(center - 0.42, -0.72, 2.03, 0.86, 1.44, 0.07, wood),
    ...(short
      ? [box(-2.41, 0.54, 1.3, 0.95, 0.05, 1.95, wood)]
      : [
          box(-1.94, -1.18, 1.3, 2.02, 0.81, 0.45, wood),
          box(-1.91, -1.16, 1.75, 1.96, 0.77, 0.13, 0xe3d5ab),
          box(-2.02, 0.54, 1.3, 1.35, 0.045, 1.9, wood),
          box(-5.72, 0.42, 1.3, 0.78, 0.045, 1.94, wood),
          box(-4.98, 0.42, 1.3, 0.045, 0.95, 1.94, wood),
        ]),
  ];
}
export function salonSigns(
  c: Container,
  k: Saloon,
  angle: number,
  flat: boolean,
) {
  const labels = createLegends(c, flat, 0.12);
  for (const s of sides)
    for (const [text, z] of [
      ['G.O.E.', 1.83],
      [saloons[k].number, 1.59],
    ] as const)
      labels.add(
        { text, fill: 0xffe6bc, anchor: [0.5, 0.5] },
        wallSpec(
          p(0, (k === 'old91' ? 1.322 : 1.472) * s, z),
          angle,
          s,
          0.145 / 32,
        ),
      );
  labels.mount();
}
