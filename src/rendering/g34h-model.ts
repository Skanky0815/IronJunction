import { G34H as g, g34hOffset } from '../shared/g34h-geometry';
import type { S36Unit } from '../shared/s36-geometry';
import { g34hGear, g34hLamp, g34hAnchors } from './g34h-gear';
import { bavarianCab } from './p35n-body';
import { coal, ladder, tenderModel } from './p35n-model';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { part, sides, line, trim } from './s36-gear';
import { lamp, signs } from './s36-model';
import { waterLid, type S36Motion } from './s36-service';
import { BAVARIAN_LOCO_PAINT as b } from './bavarian-loco-paint';
import { locoIdentity } from './loco-plates';
import type { Container } from './scene';
const { black, green, gold, iron, steel, shadow } = b;
const deckZ = 2.02;
const handle = p(7.375, -0.24, 2.72);

const polar = (i: number, r: number, x: number) =>
  p(x, r * Math.cos((i * Math.PI) / 6), 2.72 + r * Math.sin((i * Math.PI) / 6));
function door() {
  return part('smokebox-door', [
    tube(p(7.1, 0, 2.72), p(7.15, 0, 2.72), 0.835, green),
    tube(p(7.15, 0, 2.72), p(7.21, 0, 2.72), 0.74, shadow),
    tube(p(7.21, 0, 2.72), p(7.255, 0, 2.72), 0.667, green),
    ...Array.from({ length: 12 }, (_, i) =>
      tube(polar(i, 0.763, 7.15), polar(i, 0.634, 7.269), 0.024, shadow),
    ),
    ...sides.flatMap((s) => [
      tube(
        p(7.19, 0.73, 2.72 + s * 0.32),
        p(7.19, 0.73, 2.72 + s * 0.17),
        0.044,
        shadow,
      ),
      tube(
        p(7.19, 0.73, 2.72 + s * 0.25),
        p(7.277, 0.21, 2.72 + s * 0.25),
        0.036,
        shadow,
      ),
    ]),
    tube(p(7.25, 0, 2.72), p(7.375, 0, 2.72), 0.072, iron),
    tube(p(7.375, 0, 2.72), handle, 0.027, steel),
  ]);
}
function fittings() {
  const pot = (x: number, z: number, t: number, r: number, c: number) =>
    tube(p(x, 0, z), p(x, 0, t), r, c);
  const x = g.chimney.x;
  return part('fittings', [
    pot(x, 3.47, 3.59, 0.281, iron),
    pot(x, 3.59, 4.21, 0.21, black),
    pot(x, 4.21, 4.28, 0.238, iron),
    pot(x, 4.28, 4.283, 0.188, 0x101010),
    pot(g.valve.x, 3.45, 3.89, 0.225, green),
    pot(g.valve.x, 3.89, g.valve.z, 0.252, shadow),
    box(2.84, -0.466, 3.35, 1.18, 0.932, 0.779, green),
    box(2.81, -0.49, 4.129, 1.24, 0.98, 0.051, shadow),
    pot(5.47, 3.5, 3.59, 0.108, black),
    pot(5.47, 3.59, 3.65, 0.058, iron),
  ]);
}
function sandLines(s: number) {
  const at = (x: number, z: number, y = 0.896) => p(x, s * y, z);
  return [1.44, 4.2].flatMap((x) =>
    line(
      [
        at(3.43, 3.73, 0.49),
        at(3.43, 3.28, 0.71),
        at(3.43, 2.34),
        at(x, deckZ),
        at(x, 0.38, 0.64),
      ],
      black,
      0.027,
    ),
  );
}
function feedLine(s: number) {
  const at = (x: number, z: number, y = 0.89) => p(x, s * y, z);
  return [
    ...line(
      [
        at(-0.18, 2.115),
        at(1.68, 2.115),
        at(1.84, 2.11),
        at(4.49, 2.11),
        at(4.83, 2.14),
        at(4.83, 2.67, 0.76),
      ],
      iron,
      0.053,
    ),
    tube(at(1.31, 2.115), at(1.53, 2.115), 0.091, steel),
    tube(at(4.83, 2.51, 0.79), at(4.83, 2.51, 0.95), 0.11, iron),
    tube(at(0.72, 1.78, 0.56), at(3.38, 1.78, 0.56), 0.176, black),
    ...[0.92, 3.18].map((x) =>
      tube(at(x, 1.78, 0.56), at(x + 0.061, 1.78, 0.56), 0.186, iron),
    ),
  ];
}
function walkway(s: number) {
  const at = (x: number, z: number, y = 0.896) => p(x, s * y, z);
  return part('walkway:' + s, [
    box(-0.52, s * 1.06 - 0.31, deckZ - 0.07, 7.26, 0.62, 0.07, black),
    box(-0.52, s * 1.402 - 0.032, deckZ - 0.12, 7.26, 0.064, 0.12, green),
    ...[0.8, 2.84, 4.73, 5.65].map((x) =>
      tube(at(x, 1.18, 0.63), at(x, deckZ - 0.06, 1.36), 0.047, black),
    ),
    ...line(
      [at(-0.18, 2.97), at(6.72, 2.97), at(6.81, 2.87), at(6.81, 2.24)],
      black,
      0.032,
    ),
    ...[0.3, 1.92, 3.86, 5.5, 6.65].map((x) =>
      tube(at(x, 2.97, 0.71), at(x, 2.97, 0.92), 0.035, iron),
    ),
    ...line(
      [at(-0.16, 2.25), at(2.16, 2.25), at(2.49, 2.4), at(5.47, 2.4)],
      iron,
      0.046,
    ),
    box(1.59, s * 0.816 - 0.019, 2.557, 0.734, 0.038, 0.286, black),
    ...trim(s * 0.839, 1.6, 2.568, 0.714, 0.264, gold),
    ...sandLines(s),
    ...feedLine(s),
    tube(at(6.91, 2.19, 0.56), at(7.17, 1.31, 0.74), 0.054, shadow),
  ]);
}
function cylinderCover(s: number) {
  const { x, y } = g.cylinder;
  const section = (z: number, inner: number, outer: number, half: number) => [
    p(x - half, s * inner, z),
    p(x + half, s * inner, z),
    p(x + half, s * outer, z),
    p(x - half, s * outer, z),
  ];
  const top = section(2.74, 0.77, 0.922, 0.22);
  const base = section(deckZ, 0.78, 1.285, 0.25);
  return [
    ...base.map((corner, i) => {
      const j = (i + 1) % base.length;
      return surface([corner, base[j], top[j], top[i]], green);
    }),
    surface(top, green),
    box(x - 0.265, s * 1.04 - 0.27, deckZ, 0.53, 0.54, 0.026, shadow),
    box(x - 0.19, s * y - 0.16, 1.4, 0.38, 0.32, deckZ - 1.47, green),
  ];
}
function superheater() {
  return part('superheater', sides.flatMap(cylinderCover));
}
function body(entry = 0) {
  const drum = (x: number, l: number, r: number, c: number) =>
    tube(p(x, 0, 2.72), p(x + l, 0, 2.72), r, c);
  return [
    ...bavarianCab(entry, true),
    door(),
    fittings(),
    ...sides.map(walkway),
    part('boiler', [
      drum(-0.49, 5.65, 0.805, green),
      drum(5.16, 1.95, 0.832, green),
      ...[1.37, 2.56, 4.33, 5.11, 7.02].map((x) =>
        drum(x, 0.027, x < 5 ? 0.816 : 0.842, x < 5 ? 0xa18443 : shadow),
      ),
      box(-0.59, -0.794, 1.53, 1.51, 1.588, 1.19, green),
      drum(-0.59, 1.51, 0.821, green),
    ]),
    superheater(),
    part('pump', [
      tube(p(6.21, -1, deckZ), p(6.21, -1, 2.57), 0.142, black),
      ...[2.06, 2.31, 2.51].map((z) =>
        tube(p(6.21, -1, z), p(6.21, -1, z + 0.056), 0.166, steel),
      ),
    ]),
  ];
}
function tender(m: S36Motion) {
  return [
    part('tender', [
      box(-8.044, -1.44, 1.27, 5.138, 2.88, 1.44, green),
      box(-8.081, -1.475, 1.207, 5.235, 2.95, 0.072, black),
      box(-8.058, -1.467, 2.71, 5.178, 2.934, 0.055, black),
      box(-2.91, -1.32, 1.47, 0.37, 2.64, 0.077, black),
      ...[-7.028, -3.195].map((x) =>
        box(x, -1.19, 2.76, 0.07, 2.38, 0.554, black),
      ),
    ]),
    part('bunker', coal(m.fill, 0.512)),
    ...sides.flatMap((s) => [
      part('tender-side:' + s, [
        box(-7.008, s * 1.157 - 0.037, 2.757, 3.888, 0.074, 0.557, black),
        ...[-6.94, -5.7, -4.46, -3.22].map((x) =>
          box(x, s * 1.2 - 0.022, 2.76, 0.058, 0.044, 0.56, iron),
        ),
        ...trim(s * 1.451, -7.916, 1.418, 4.874, 1.2, 0x8c8854),
        ...ladder(s, g.rearStep.x),
        tube(p(-2.938, s * 1.45, 1.42), p(-2.938, s * 1.45, 2.79), 0.029, iron),
      ]),
      ...waterLid(s, green, m.water, g.waterHinge(s)),
      lamp(-1, s, green, g34hLamp(-1, s)),
    ]),
  ];
}
export const placedG34h = tenderModel({
  id: 'g34h',
  offset: g34hOffset,
  anchors: g34hAnchors,
  gear: g34hGear,
  body,
  frontLamp: (s) => lamp(1, s, green, g34hLamp(1, s)),
  tender,
  sandHinge: g.sandHinge,
  doorHinge: g.doorHinge,
  handle,
});
export function g34hPlates(number = g.serial) {
  return [
    ['K. Bay. St. B.', -5.479, 1.47, 2.018, 1.88, 0.224],
    [g.short, -0.98, 1.52, 2.381, 0.458, 0.128],
    [locoIdentity(number).serial, 1.957, 0.85, 2.7, 0.58, 0.205],
  ] as const;
}
export function g34hSigns(
  obj: Container,
  angle: number,
  side: boolean,
  unit?: S36Unit,
  number?: string,
) {
  signs(obj, angle, side, unit, g34hPlates(number), g);
}
