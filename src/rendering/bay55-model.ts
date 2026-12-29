import { BAY55 as g, bay55Offset } from '../shared/bay55-geometry';
import type { S36Unit } from '../shared/s36-geometry';
import { bay55Gear, bay55Lamp, bay55Anchors } from './bay55-gear';
import { windowReveal } from './bavarian-cab-window';
import { cab, cabFittings, entryDoor } from './p35n-body';
import { coal, ladder, tenderModel } from './p35n-model';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { part, sides, line } from './s36-gear';
import { lamp, signs } from './s36-model';
import { waterLid, type S36Motion } from './s36-service';
import { BAVARIAN_LOCO_PAINT as b } from './bavarian-loco-paint';
import { locoIdentity } from './loco-plates';
import type { Container } from './scene';
const { black, green, gold, iron, shadow } = b;
const handle = p(8.69, -0.27, 2.75);
const deckZ = 2.126;

const polar = (i: number, r: number, x: number) =>
  p(
    x,
    r * Math.cos((i * Math.PI) / 12),
    2.75 + r * Math.sin((i * Math.PI) / 12),
  );
const panel = (i: number) =>
  surface(
    [
      polar(i, 0.756, 8.42),
      polar(i + 1, 0.756, 8.42),
      polar(i + 1, 0.064, 8.63),
      polar(i, 0.064, 8.63),
    ],
    green,
  );
function smokeboxFront() {
  return part('smokebox-front', [
    tube(p(8.35, 0, 2.75), p(8.395, 0, 2.75), 0.914, green),
    tube(p(8.395, 0, 2.75), p(8.402, 0, 2.75), 0.761, iron),
    tube(p(8.402, 0, 2.75), p(8.41, 0, 2.75), 0.713, 0x080808),
    ...Array.from({ length: 12 }, (_, i) =>
      tube(polar(2 * i, 0.843, 8.395), polar(2 * i, 0.843, 8.411), 0.028, iron),
    ),
    ...sides.flatMap((s) => {
      const start = p(8.235, s * 0.91, 2.79),
        foot = p(8.78, s * 1.259, 1.305);
      return [
        tube(p(8.235, s * 0.86, 2.79), p(8.235, s * 0.965, 2.79), 0.078, black),
        tube(start, foot, 0.048, black),
        box(8.69, s * 1.259 - 0.079, 1.305, 0.18, 0.158, 0.046, black),
      ];
    }),
  ]);
}
function door() {
  return part('smokebox-door', [
    tube(p(8.415, 0, 2.75), p(8.422, 0, 2.75), 0.771, shadow),
    ...Array.from({ length: 24 }, (_, i) => panel(i)),
    ...sides.flatMap((s) => [
      tube(
        p(8.42, 0.79, 2.75 + s * 0.35),
        p(8.42, 0.79, 2.75 + s * 0.16),
        0.048,
        iron,
      ),
      tube(
        p(8.42, 0.79, 2.75 + s * 0.25),
        p(8.59, 0.23, 2.75 + s * 0.25),
        0.037,
        shadow,
      ),
    ]),
    tube(p(8.618, 0, 2.75), p(8.69, 0, 2.75), 0.078, iron),
    tube(p(8.69, 0, 2.75), handle, 0.027, black),
  ]);
}
function fittings() {
  const pot = (x: number, z: number, t: number, r: number, c: number) =>
    tube(p(x, 0, z), p(x, 0, t), r, c);
  const x = g.chimney.x;
  return part('fittings', [
    pot(x, 3.54, 3.71, 0.324, black),
    pot(x, 3.71, 4.27, 0.216, iron),
    pot(x, 4.27, g.chimney.z, 0.261, black),
    pot(x, g.chimney.z, g.chimney.z + 0.003, 0.194, 0x101010),
    ...[g.sand.x, g.drive[3]].flatMap((d) => [
      pot(d, 3.45, 3.7, 0.493, green),
      pot(d, 3.7, 4.046, 0.472, green),
      pot(d, 4.046, 4.1, 0.447, green),
    ]),
    pot(g.drive[3], 4.1, 4.148, 0.254, shadow),
    ...sides.flatMap((s) => [
      tube(
        p(0.46, 0.129 * s, 3.58),
        p(0.46, 0.129 * s, g.valve.z),
        0.082,
        iron,
      ),
      tube(p(0.46, 0.129 * s, 3.85), p(0.46, 0.129 * s, 3.904), 0.111, black),
    ]),
    pot(0.94, 3.6, 3.87, 0.038, gold),
  ]);
}
function openSide(s: number) {
  const y = s * 1.438,
    at = (x: number, z: number) => p(x, 1.495 * s, z);
  return part('cab:side:' + s, [
    box(-2.04, y - 0.041, 1.58, 1.92, 0.082, 1.17, green),
    box(-1.06, y - 0.041, 3.61, 0.94, 0.082, 0.198, green),
    ...windowReveal((u, v, d) => p(-0.59 - s * u, s * (1.479 + d), 3.18 + v), {
      width: 0.33,
      height: 0.337,
      wallWidth: 0.47,
      wallHeight: 0.43,
      shape: 'rounded',
    }),
    box(-2.5, y - 0.038, 3.736, 1.47, 0.076, 0.072, shadow),
    box(-2.04, y - 0.041, 2.724, 1.01, 0.082, 0.047, shadow),
    ...[-2.477, -2.015].map((x) => tube(at(x, 1.48), at(x, 2.82), 0.026, iron)),
    tube(at(-1, 2.245), p(-1, s * 1.521, 2.245), 0.252, gold),
    tube(p(-1, s * 1.521, 2.245), p(-1, s * 1.534, 2.245), 0.226, black),
    box(-2.49, y - 0.064, 1.577, 2.37, 0.128, 0.051, b.steel),
  ]);
}
function cover(s: number) {
  const x = g.cylinder.x;
  const strip = (z: number, d: number, w: number) => [
    p(x - w, s * d, z),
    p(x + w, s * d, z),
  ];
  const [a, b] = strip(2.49, 0.918, 0.49),
    [c, d] = strip(1.48, 1.479, 0.528);
  const [e, f] = strip(1.48, 0.736, 0.528);
  return [
    surface([a, b, d, c], green),
    surface([a, c, e], shadow),
    surface([b, f, d], green),
    surface([e, f, b, a], green),
    tube(a, b, 0.026, iron),
    tube(c, d, 0.028, shadow),
  ];
}
function sandLines(s: number) {
  const at = (x: number, z: number, y = 0.96) => p(x, s * y, z);
  return [3.06, 3.98].flatMap((x) =>
    line(
      [
        at(g.sand.x, 3.9, 0.47),
        at(g.sand.x, 3.38, 0.74),
        at(g.sand.x, 2.54),
        at(x, deckZ),
        at(x, 0.36, 0.62),
      ],
      black,
      0.027,
    ),
  );
}
function pipes(s: number) {
  const at = (x: number, z: number, y = 0.96) => p(x, s * y, z);
  return [
    ...line(
      [at(-0.18, 3.03), at(8.135, 3.03), at(8.235, 2.92), at(8.235, 2.79)],
      iron,
      0.029,
    ),
    ...[0.3, 1.92, 3.86, 5.5, 6.65, 8.12].map((x) =>
      tube(at(x, 3.03, 0.79), at(x, 3.03, 0.985), 0.035, iron),
    ),
    ...line(
      [at(-0.16, 2.736), at(4.79, 2.426), at(4.91, 2.39), at(4.98, deckZ)],
      b.steel,
      0.042,
    ),
    ...sandLines(s),
    tube(at(4.78, 2.426), at(4.89, 2.392), 0.065, iron),
  ];
}
function walkway(s: number) {
  return part('walkway:' + s, [
    box(-0.48, s * 1.1 - 0.27, deckZ - 0.075, 8.72, 0.54, 0.075, black),
    box(-0.48, s * 1.4 - 0.03, deckZ - 0.094, 8.72, 0.06, 0.094, b.steel),
    ...[1.22, 2.72, 4.32, 5.82, 7.16].map((u) =>
      tube(p(u, s * 0.63, 1.22), p(u, s * 1.35, deckZ - 0.05), 0.046, black),
    ),
    ...pipes(s),
    ...cover(s),
  ]);
}
function compressor() {
  return part('compressor', [
    tube(p(6.22, -1.106, deckZ), p(6.22, -1.106, 2.89), 0.147, black),
    ...[2.15, 2.42, 2.81].map((z) =>
      tube(p(6.22, -1.106, z), p(6.22, -1.106, z + 0.055), 0.173, iron),
    ),
    ...line(
      [p(6.22, -1.106, 2.88), p(6.22, -1.106, 3.16), p(5.83, -0.66, 3.36)],
      black,
      0.039,
    ),
  ]);
}
function body(entry = 0) {
  const drum = (x: number, l: number, r: number, c: number) =>
    tube(p(x, 0, 2.75), p(x + l, 0, 2.75), r, c);
  return [
    cab(true),
    cabFittings(),
    ...sides.flatMap((s) => [openSide(s), entryDoor(s, entry)]),
    smokeboxFront(),
    door(),
    fittings(),
    ...sides.map(walkway),
    part('boiler', [
      drum(-0.49, 6.3, 0.887, green),
      drum(5.81, 2.55, 0.915, green),
      ...[1.42, 2.67, 4.21, 5.77, 7.07, 8.26].map((x) =>
        drum(x, 0.035, x < 5.8 ? 0.899 : 0.929, b.steel),
      ),
      box(-0.59, -0.84, 1.5, 1.71, 1.68, 1.25, green),
      drum(-0.59, 1.71, 0.903, green),
    ]),
    compressor(),
  ];
}
function tenderSide(s: number) {
  const y = s * 1.451;
  return part('tender-side:' + s, [
    box(-7.916, s * 1.159 - 0.038, 2.757, 4.796, 0.076, 0.52, green),
    box(-4.9, s * 1.159 - 0.038, 3.277, 1.78, 0.076, 0.219, green),
    surface(
      [
        p(-5.744, s * 1.197, 3.277),
        p(-4.9, s * 1.197, 3.277),
        p(-4.9, s * 1.197, 3.496),
      ],
      green,
    ),
    ...[-7.89, -6.93, -5.7, -4.47, -3.22].map((x) =>
      box(x, y - 0.018, 1.32, 0.036, 0.036, 1.39, shadow),
    ),
    ...ladder(s, g.rearStep.x),
    tube(p(-2.938, y, 1.42), p(-2.938, y, 2.79), 0.029, iron),
  ]);
}
function tender(m: S36Motion) {
  return [
    part('tender', [
      box(-8.964, -1.44, 1.27, 6.058, 2.88, 1.44, green),
      box(-9.001, -1.475, 1.207, 6.155, 2.95, 0.072, black),
      box(-8.978, -1.467, 2.71, 6.098, 2.934, 0.055, black),
      box(-2.91, -1.32, 1.47, 0.37, 2.64, 0.077, black),
      box(-7.948, -1.19, 2.76, 0.07, 2.38, 0.517, green),
      box(-3.195, -1.19, 2.76, 0.07, 2.38, 0.736, green),
    ]),
    part('bunker', coal(m.fill, -0.408)),
    ...sides.flatMap((s) => [
      tenderSide(s),
      ...waterLid(s, green, m.water, g.waterHinge(s)),
      lamp(-1, s, green, bay55Lamp(-1, s)),
    ]),
  ];
}
export const placedBay55 = tenderModel({
  id: 'bay55',
  offset: bay55Offset,
  anchors: bay55Anchors,
  gear: bay55Gear,
  body,
  frontLamp: (s) => lamp(1, s, green, bay55Lamp(1, s)),
  tender,
  sandHinge: g.sandHinge,
  doorHinge: g.doorHinge,
  handle,
});
export function bay55Plates(number = g.serial) {
  return [
    ['K. BAY. STS. B.', -6.31, 1.49, 2.094, 1.69, 0.184],
    [g.short, -1, 1.546, 2.326, 0.322, 0.091],
    [locoIdentity(number).serial, -1, 1.546, 2.171, 0.322, 0.119],
  ] as const;
}
export function bay55Signs(
  obj: Container,
  angle: number,
  side: boolean,
  unit?: S36Unit,
  number?: string,
) {
  signs(obj, angle, side, unit, bay55Plates(number), g);
}
