import { S5EL as g } from '../shared/s5el-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { uprightRevolve } from './g3-shapes';
import { pump } from './s4-smokebox';
import { sidePrism } from './g3-shapes';
import { cab, lids } from './s3-body';
import { frame, line, wheels } from './s3-frame';
import { coal } from './s3-tender';
import { erfurtTender } from './s4-tender';
import { smokeboxFittings } from './g3-smokebox';
import { boilerRing, BOILER_RING_WIDTH } from './boiler-ring';
import { squareHandleLamp } from './loco-lamp-shapes';
import { S51, s3LampStand } from '../shared/s3-geometry';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';
import { flatRod } from './flat-rod';
import { g81Phase } from './g81-motion-points';

const sides = [-1, 1];
function boiler() {
  const at = (x: number) => p(x, 0, 2.44);
  return g3Part('boiler', [
    tube(at(-0.34), at(5.14), 0.704, c.green),
    tube(at(5.14), at(6.5), 0.72, c.black),
    box(-0.32, -0.65, 1.26, 1.82, 1.3, 1.21, c.green),
    ...[0.57, 1.55, 2.77, 4.05, 5.13, 6.47].map((x) =>
      boilerRing(x - BOILER_RING_WIDTH / 2, {
        boilerZ: 2.44,
        boilerRadius: x >= 5.13 ? 0.72 : 0.704,
      }),
    ),
    ...squareHandleLamp(6.42, 0, 3.305 + s3LampStand, s3LampStand),
    ...chimney(),
    ...boilerTop(),
  ]);
}
function chimney() {
  return uprightRevolve(
    g.chimney.x,
    0,
    [
      [3.08, 0.34],
      [3.18, 0.24],
      [3.32, 0.205],
      [4.12, 0.25],
      [4.15, 0.28],
      [4.2, 0.28],
      [4.2, 0.205],
      [4.02, 0.205],
    ],
    c.black,
  );
}
function boilerTop() {
  return [
    ...uprightRevolve(
      g.sand.x,
      0,
      [
        [3.01, 0.44],
        [3.16, 0.386],
        [3.55, 0.386],
        [3.61, 0.303],
      ],
      c.green,
    ),
    ...uprightRevolve(
      0.06,
      0,
      [
        [3.04, 0.29],
        [3.17, 0.23],
        [3.53, 0.23],
        [3.57, 0.18],
      ],
      c.green,
    ),
    ...[-0.12, 0.12].map((y) =>
      tube(p(0.06, y, 3.54), p(0.06, y, 3.72), 0.048, c.brass),
    ),
  ];
}
function pipes(s: number) {
  const y = s * 0.76;
  return g3Part('pipes:' + s, [
    tube(p(-0.34, y, 2.55), p(6.4, y, 2.55), 0.022, c.black),
    ...[0.18, 1.49, 2.8, 4.1, 5.25, 6.34].map((x) =>
      tube(p(x, s * 0.65, 2.55), p(x, y, 2.55), 0.018, c.black),
    ),
    ...line(
      [
        [-0.32, 2.34],
        [4.58, 2.34],
        [4.82, 2.15],
        [6.26, 2.15],
      ],
      y,
      c.black,
      0.021,
    ),
    tube(p(6.26, y, 2.15), p(6.26, s * 0.6, 2.15), 0.041, c.black),
    ...lowerPipes(s, y),
  ]);
}
function lowerPipes(s: number, y: number) {
  return [
    tube(p(g.sand.x, s * 0.36, 3.43), p(2.4, y, 2.52), 0.022, c.greenLight),
    tube(p(2.4, y, 2.52), p(2.98, s * 0.94, 1.59), 0.022, c.greenLight),
    tube(p(2.98, s * 0.94, 1.59), p(3.01, s * 0.936, 0.13), 0.022, c.red),
    tube(p(-0.31, s * 0.83, 2.35), p(1.37, s * 0.83, 2.07), 0.04, c.motion),
    tube(p(1.37, s * 0.83, 2.07), p(1.37, s * 0.55, 2.07), 0.04, c.motion),
    tube(
      p(g.cylinder.x, s * 0.54, 2.04),
      p(g.cylinder.x, s * 1.155, 1.48),
      0.109,
      c.black,
    ),
    box(5.1, s * 0.72 - 0.21, 1.57, 0.96, 0.42, 0.52, c.black),
  ];
}
function outer(s: number) {
  const y = 1.155 * s,
    at = (x: number) => p(x, y, 0.99);
  return g3Part(
    'cylinder:' + s,
    [
      tube(at(3.73), at(4.57), 0.309, c.green),
      ...[3.7, 4.54].map((x) => tube(at(x), at(x + 0.055), 0.326, c.black)),
      tube(at(4.59), at(4.68), 0.221, c.black),
      tube(at(4.68), at(5.29), 0.049, c.black),
      box(3.79, y - 0.205, 1.19, 0.72, 0.41, 0.31, c.green),
      ...[0.855, 1.11].map((z) =>
        box(2.44, y - 0.055, z, 1.31, 0.11, 0.036, c.gearSteel),
      ),
      box(2.44, y - 0.06, 0.85, 0.045, 0.12, 0.53, c.black),
    ],
    'engine',
    p(g.cylinder.x - 4.15),
  );
}
function bogie(s: number) {
  const y = 1.019 * s,
    [a, b] = g.leading;
  return [
    box(a - 0.33, y - 0.054, 0.55, b - a + 0.66, 0.108, 0.174, c.red),
    box(a - 0.22, y - 0.037, 0.719, b - a + 0.44, 0.074, 0.071, c.darkRed),
    ...g.leading.flatMap((x) => [
      tube(p(x, s * 0.81, 0.45), p(x, y, 0.45), 0.09, c.darkRed),
      box(x - 0.135, y - 0.105, 0.318, 0.27, 0.21, 0.286, c.red),
      box(x - 0.23, y - 0.064, 0.75, 0.46, 0.128, 0.071, c.darkRed),
      tube(p(x, y, 0.45), p(x, y + s * 0.124, 0.45), 0.088, c.darkRed),
    ]),
    tube(p(4.21, y, 1.26), p(7.03, y, 1.26), 0.158, c.black),
    box(5.49, y - 0.18, 0.75, 0.29, 0.36, 0.76, c.red),
    ...[4.44, 6.8].map((x) =>
      tube(p(x, y, 1.26), p(x + 0.053, y, 1.26), 0.17, c.darkRed),
    ),
    tube(p(5.14, s * 0.29, 1.13), p(6.04, s * 0.29, 1.13), 0.303, c.black),
    tube(p(6.04, s * 0.29, 1.13), p(6.15, s * 0.29, 1.13), 0.225, c.black),
  ];
}
function innerGear(s: number, rotation: number) {
  const phase = g81Phase(s, rotation - 1.86) + Math.PI,
    y = s * 0.29;
  const pin = p(
    g.drivers[1] + 0.32 * Math.cos(phase),
    y,
    0.99 + 0.32 * Math.sin(phase),
  );
  const shoe = p(pin.x + Math.sqrt(2.32 ** 2 - (pin.z - 1.13) ** 2), y, 1.13);
  return [
    flatRod(p(g.drivers[1], y, g.radius), pin, 0.09, c.darkRed),
    flatRod(pin, shoe, 0.077, c.gearSteel),
    tube(shoe, p(5.18, y, 1.13), 0.043, c.gearSteel),
  ];
}
function runningGear(m: G3Motion, moving: boolean) {
  const parts: Part[] = wheels(m.rotation, moving, g);
  for (const s of sides) {
    const rod = parts.find((q) => q.id === 'g3:connecting-rod:' + s)!;
    rod.shapes.push(...innerGear(s, m.rotation));
  }
  return parts;
}
function body() {
  return [
    ...cab(true, false, false, true),
    boiler(),
    g3Part(
      'dome',
      uprightRevolve(
        3.35,
        0,
        [
          [3, 0.5],
          [3.17, 0.43],
          [3.66, 0.43],
          [3.78, 0.38],
          [3.85, 0.24],
          [3.87, 0],
        ],
        c.green,
      ),
    ),
    g3Part('roof-vent', [
      box(-2.01, -0.46, 3.636, 0.65, 0.92, 0.11, c.black),
      box(-2.06, -0.51, 3.74, 0.75, 1.02, 0.035, c.roof),
    ]),
    ...smokeboxFittings().map((q) => ({ ...q, origin: p(0, 0, 0.56) })),
    ...sides.map(pipes),
    { ...pump(), origin: p(0.81, 0, 0) },
  ];
}
export function a18Pieces(variant: G3Variant, m: G3Motion, moving: boolean) {
  const bare = variant === 'chassis',
    parts = runningGear(m, moving);
  if (!moving) {
    parts.push(
      ...frame('s51', false, true).filter(
        (q) => !q.id.startsWith('g3:cylinder:'),
      ),
      ...sides.map(outer),
      g3Part('inside-cylinders', sides.flatMap(bogie)),
      ...tender(bare),
    );
    if (!bare) parts.push(...body());
  }
  if (!bare) parts.push(...hatches(m));
  return parts;
}
function hatches(m: G3Motion) {
  const [sand, water] = lids(m.sand, m.water, 's51');
  return [
    {
      ...sand,
      origin: p(
        sand.origin.x + g.sand.x - S51.sand.x,
        sand.origin.y,
        sand.origin.z + g.sand.z - S51.sand.z,
      ),
    },
    lowerWaterFitting(water),
  ];
}

function lowerWaterFitting(part: Part) {
  const { x, y, z } = part.origin;
  return { ...part, origin: p(x, y, z + g.water.z - S51.water.z) };
}

const tankTop = g.water.z - 0.15;
const bunkerTop = g.coal.z - 0.04;
const tankRear = g.rear + 0.38;
function tender(bare: boolean) {
  const parts = erfurtTender(bare, { ...S51, tenderAxles: g.tenderAxles });
  if (bare) return parts;
  return [
    ...parts
      .filter((q) => q.id !== 'g3:tender-body')
      .map((q) => (q.id === 'g3:tender-water-neck' ? lowerWaterFitting(q) : q)),
    g3Part('tender-body', tankBody(), 'tender'),
    g3Part(
      'tender-coal',
      sides.flatMap((s) => coal(s, true)),
      'tender',
      p(0, 0, g.coal.z - S51.coal.z),
    ),
  ];
}
function tankBody() {
  const crossWall = (x: number, w: number, drop: number) =>
    box(x, -1.27, tankTop, w, 2.54, bunkerTop - drop - tankTop, c.green);
  return [
    box(
      tankRear,
      -1.367,
      1.21,
      -2.65 - tankRear,
      2.734,
      tankTop - 1.21,
      c.green,
    ),
    crossWall(tankRear, 0.065, 0.07),
    crossWall(-7.09, 0.07, 0.06),
    crossWall(-3.19, 0.06, 0.19),
    ...sides.flatMap(tenderWall),
  ];
}
function tenderWall(s: number) {
  const edge: [number, number][] = [
    [tankRear, bunkerTop - 0.07],
    [-3.72, bunkerTop],
    [-3.48, bunkerTop - 0.04],
    [-2.65, tankTop + 0.024],
  ];
  const a = s * 1.27,
    b = s * 1.316;
  return [
    ...sidePrism(
      [[tankRear, tankTop], ...edge, [-2.65, tankTop]],
      Math.min(a, b),
      Math.max(a, b),
      c.green,
    ),
    ...line(edge, s * 1.307, c.greenLight, 0.022),
    box(
      tankRear,
      s * 1.35 - 0.028,
      tankTop - 0.026,
      -2.65 - tankRear,
      0.056,
      0.035,
      c.greenLight,
    ),
  ];
}
