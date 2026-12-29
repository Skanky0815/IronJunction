import { DII as g } from '../shared/dii-geometry';
import { point as p, type Part } from './modular/assembly';
import { part, sides } from './r33-gear';
import { diiCab } from './dii-cab';
import { locoIdentity } from './loco-plates';
import { diiAnchors, diiChassis } from './dii-gear';
import { box, tube, surface } from './platform-primitives';
import { BAVARIAN_LOCO_PAINT as c } from './bavarian-loco-paint';
import { cap, servicePose } from './dxi-model';
import { framePanel } from './dxi-lining';
import { tiltT11Part } from './t11-hinge';
import { diiLamp, fittings } from './dii-fittings';
import { createLegends, wallSpec } from './lettering/lettering';
import type { Container } from './scene';
const { black, green, shadow, iron } = c;
function tank(s: number) {
  const y = s * 0.998,
    outer = s * 1.334,
    w = g.water(s);
  return part('tank:' + s, [
    box(-1.72, y - 0.332, 1.798, 2.52, 0.664, 0.676, green),
    box(-2.31, y - 0.332, 1.437, 0.59, 0.664, 1.037, green),
    box(-2.31, y - 0.343, 2.474, 3.14, 0.686, 0.042, black, 'cabMetal'),
    tube({ ...w, z: 2.508 }, w, 0.174, black),
    ...[-1.43, -0.68, 0.64].map((x) =>
      box(x, y - 0.265, 1.43, 0.059, 0.53, 0.371, shadow),
    ),
    tube(p(-2.74, outer, 2.516), p(0.8, outer, 2.516), 0.023, iron),
    tube(p(-1.68, outer, 1.81), p(-1.68, outer, 2.47), 0.017, shadow),
    box(-0.925, s * 1.345 - 0.013, 1.995, 0.64, 0.026, 0.29, black),
    ...framePanel(1.361 * s, -0.925, -0.285, 1.995, 2.285, 0.018),
  ]);
}
function bunker(open: number) {
  const h = g.coalHinge;
  return [
    part('bunker', [
      box(-1.68, -1.31, 2.512, 0.86, 0.62, 0.034, c.coal, 'coal'),
      ...sides.flatMap((s) => [
        box(-1.68, -1 + s * 0.302 - 0.016, 2.508, 0.86, 0.032, 0.053, black),
        box(s < 0 ? -1.686 : -0.844, -1.3, 2.508, 0.03, 0.6, 0.053, black),
      ]),
    ]),
    tiltT11Part(
      part(
        'hatch:coal:-1',
        [
          box(0, -0.32, 0, 0.86, 0.64, 0.035, black, 'cabMetal'),
          tube(p(0.75, -0.1, 0.073), p(0.75, 0.1, 0.073), 0.019, iron),
          ...sides.map((s) =>
            tube(p(0.75, s * 0.1, 0.034), p(0.75, s * 0.1, 0.073), 0.017, iron),
          ),
        ],
        h,
      ),
      'y',
      -open * 1.46,
    ),
  ];
}
function pipes(s: number) {
  const at = (x: number, z: number, y = 0.72) => p(x, y * s, z);
  return [
    tube(at(-1.68, 2.71), at(3.34, 2.71), 0.022, c.steel),
    ...[-1.4, -0.23, 0.93, 2.24, 3.26].map((x) =>
      tube(at(x, 2.71, 0.52), at(x, 2.71, 0.74), 0.03, iron),
    ),
    tube(at(0.23, 3.23, 0.29), at(0.23, 2.64, 0.627), 0.024, black),
    tube(at(0.23, 2.64, 0.627), at(0.64, 1.48, 0.63), 0.024, black),
    surface(
      [
        at(2.31, 1.437, 0.976),
        at(2.84, 1.437, 0.976),
        at(2.91, 2.38, 0.652),
        at(2.413, 2.38, 0.652),
      ],
      iron,
    ),
    tube(at(0.8, 2.516, 1.334), at(0.8, 2.516, 0.63), 0.025, black),
    tube(at(2.33, 2.01, 0.57), at(2.96, 1.46, 1.08), 0.068, iron),
    tube(at(3.31, 2.45, 0.69), at(3.87, 1.43, 1.19), 0.025, black),
    tube(at(0.99, 1.59, 1.18), at(2.36, 1.59, 1.18), 0.037, black),
    ...[1.01, 2.33].map((x) =>
      tube(at(x, 1.59, 1.18), at(x, 1.437, 1.18), 0.031, black),
    ),
  ];
}
function boiler() {
  const barrel = (a: number, b: number, r: number, color: number) =>
    tube(p(a, 0, 2.36), p(b, 0, 2.36), r, color);
  return part('boiler', [
    barrel(-1.72, 2.26, 0.646, green),
    box(-1.71, -0.63, 1.437, 1.04, 1.26, 0.95, green),
    ...[-1.3, -0.48, 0.92, 2.17].flatMap((x) => [
      barrel(x, x + 0.061, 0.657, shadow),
      barrel(x + 0.022, x + 0.033, 0.663, c.lining),
    ]),
    barrel(2.25, 3.43, 0.662, black),
    barrel(2.25, 2.31, 0.682, iron),
    barrel(3.368, 3.432, 0.687, iron),
    box(2.53, -0.465, 1.437, 0.62, 0.93, 0.67, black),
    ...sides.flatMap(pipes),
  ]);
}
function smokebox() {
  const face = (x: number, h: number, r: number, color: number) =>
    tube(p(x, 0, 2.36), p(x + h, 0, 2.36), r, color);
  return {
    ...part('smokebox-door', [
      face(3.43, 0.052, 0.615, black),
      face(3.482, 0.071, 0.54, iron),
      face(3.553, 0.04, 0.48, black),
      face(3.593, 0.089, 0.059, iron),
      tube(p(3.675, 0, 2.36), p(3.675, -0.26, 2.29), 0.021, iron),
      ...doorHinges(),
      ...Array.from({ length: 10 }, (_, i) => {
        const a = (i * Math.PI) / 5,
          y = 0.55 * Math.cos(a),
          z = 2.36 + 0.55 * Math.sin(a);
        return tube(p(3.47, y, z), p(3.554, y, z), 0.029, iron);
      }),
    ]),
    anchors: { hinge: g.hinge },
  };
}
const rest = { entry: 0, water: 0, coal: 0, sand: 0, door: 0, cleaning: 0 };
function body(view: string, m: typeof rest) {
  return [
    ...diiCab(view === 'cab', m.entry),
    diiLamp(1, 0),
    ...sides.map(tank),
    ...bunker(m.coal),
    boiler(),
    fittings(),
    smokebox(),
    cap('sand', g.sand, 0.2, m.sand, part),
    ...sides.flatMap((s) => [
      cap('water:' + s, g.water(s), 0.18, m.water, part),
      ...sides.map((k) => diiLamp(s, k)),
    ]),
  ];
}
export function placedDii(
  angle = 0,
  phase = 0,
  view = 'model',
  m: typeof rest & { remaining?: number | undefined } = rest,
) {
  const root: Part = {
    id: 'dii',
    origin: p(),
    yaw: angle,
    shapes: [],
    anchors: diiAnchors(phase),
  };
  const parts = [
    ...diiChassis(phase),
    ...(view === 'chassis' ? [] : body(view, m)),
  ];
  return servicePose(
    [
      root,
      ...parts.map((q) => ({
        ...q,
        parent: 'dii',
        id: q.id.replace(/^r33:/, 'dii:'),
      })),
    ],
    m,
    'dii',
  );
}
export function diiLabels(number = g.serial) {
  const { serial } = locoIdentity(number);
  return [
    [serial, -0.605, 2.14, 0.183 * Math.min(1, 4 / serial.length)],
    ['D II', -0.605, 2.385, 0.114],
  ] as const;
}
export function diiSigns(
  obj: Container,
  angle: number,
  side: boolean,
  number?: string,
) {
  const labels = createLegends(obj, side);
  for (const s of sides)
    for (const [text, x, z, h] of diiLabels(number))
      labels.add(
        { text, fill: c.lettering, anchor: [0.5, 0.5] },
        wallSpec(p(x, s * 1.379, z), angle, s, h / 32),
      );
  labels.mount();
}

function doorHinges() {
  return sides.flatMap((s) => [
    tube(
      p(3.43, 0.605, 2.36 + 0.19 * s),
      p(3.6, 0.15, 2.36 + 0.19 * s),
      0.024,
      black,
    ),
    tube(
      p(3.43, 0.605, 2.295 + 0.19 * s),
      p(3.43, 0.605, 2.425 + 0.19 * s),
      0.041,
      iron,
    ),
  ]);
}
