import { guide } from './loading-skids';
import { point, transform, type PlacedPart } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { roundLog } from './round-log';
import { walkWorker } from './work-life-motion';

export const MILL_PERIOD = 14;
export const MILL_SAW = point(10.8, 7.3);
const iron = 0x38443b;
const steel = 0x837f70;
const oxide = 0x8c4533;
const sides = [-1, 1];
const radius = 0.41;
const span = 2 * Math.PI * radius;
const shaft = 0.68;
const throwRadius = 0.2;

function part(
  id: string,
  shapes: PlacedPart['shapes'],
  offset = point(),
): PlacedPart {
  return {
    id: 'mill-life:' + id,
    origin: point(),
    position: transform(offset, MILL_SAW, 0),
    angle: 0,
    shapes,
  };
}

function bench() {
  return sides.flatMap((s) => [
    box(-3.65, s * 0.29 - 0.07, 0.53, 7.3, 0.14, 0.16, 0x75573b, 'sawmillBeam'),
    box(-3.65, s * 0.29 - 0.04, 0.69, 7.3, 0.08, 0.05, steel, 'iron'),
    ...[-3.4, -1.25, 1.25, 3.4].map((x) =>
      box(
        x - 0.09,
        s * 0.29 - 0.09,
        0,
        0.18,
        0.18,
        0.53,
        0x694e37,
        'hutTimber',
      ),
    ),
    box(-0.35, s * 0.61 - 0.11, 0, 0.26, 0.22, 0.16, iron, 'iron'),
    box(-0.3, s * 0.61 - 0.08, 0.16, 0.18, 0.16, 2.21, iron, 'iron'),
    ...[0.87, 1.56].map((z) =>
      box(-0.16, s * 0.55 - 0.15, z, 0.29, 0.3, 0.11, steel, 'iron'),
    ),
  ]);
}

function motor() {
  return [
    box(-0.31, -0.75, 2.37, 0.46, 1.5, 0.15, iron, 'iron'),
    box(-span - 0.43, 0.48, 0, 0.86, 0.61, 0.21, 0x857869, 'stone'),
    tube(
      point(-span, 0.5, shaft),
      point(-span, 0.97, shaft),
      0.39,
      iron,
      'iron',
    ),
    box(-span - 0.26, 0.54, 0.21, 0.52, 0.4, 0.22, iron, 'iron'),
  ];
}

function drive() {
  return [
    ...motor(),
    box(-0.15, 1.24, 0, 0.3, 0.16, shaft, iron, 'iron'),
    tube(point(0, 1.23, shaft), point(0, 1.42, shaft), 0.1, steel, 'iron'),
    ...[-span, 0].flatMap((x) => [
      tube(point(x, 0.96, shaft), point(x, 1.15, shaft), radius, iron, 'iron'),
      tube(point(x, 1.15, shaft), point(x, 1.17, shaft), 0.34, oxide, 'iron'),
      tube(point(x, 1.17, shaft), point(x, 1.24, shaft), 0.1, steel, 'iron'),
    ]),
    ...sides.map((s) =>
      box(
        -span,
        0.98,
        shaft + s * radius - 0.02,
        span,
        0.15,
        0.04,
        0x754830,
        'timber',
      ),
    ),
  ];
}

const frame = [
  ...sides.map((s) =>
    box(-0.06, s * 0.45 - 0.04, 0.27, 0.12, 0.08, 1.62, oxide, 'iron'),
  ),
  ...[0.23, 1.89].map((z) => box(-0.08, -0.5, z, 0.16, 1, 0.11, oxide, 'iron')),
  ...[-0.13, 0, 0.13].map((y) =>
    box(-0.09, y - 0.014, 0.34, 0.18, 0.028, 1.55, 0xc3c2b5, 'iron'),
  ),
  box(-0.06, 0.46, 0.23, 0.12, 0.38, 0.1, oxide, 'iron'),
  box(-0.06, 0.76, 0.33, 0.12, 0.08, 0.3, oxide, 'iron'),
  ...sides.map((s) =>
    box(-0.31, 0.74, shaft + s * 0.08 - 0.03, 0.62, 0.12, 0.06, oxide, 'iron'),
  ),
];

const carriage = [
  ...roundLog(-2, 2, 0, 1.13, 0.27),
  ...sides.map((s) =>
    box(1.7 * s - 0.09, -0.4, 0.74, 0.18, 0.8, 0.12, 0x987045, 'hutTimber'),
  ),
  tube(point(1.7, -0.38, 0.8), point(1.7, -0.46, 1.12), 0.035, iron, 'iron'),
  tube(
    point(1.45, -0.46, 1.12),
    point(1.95, -0.46, 1.12),
    0.04,
    0xa57947,
    'timber',
  ),
];

const machine = part('machine', [...bench(), ...drive()]);
const pin = [tube(point(0, 0.71), point(0, 0.97), 0.05, steel, 'iron')];
const nut = [tube(point(0, 1.17), point(0, 1.23), 0.055, 0xdec89e, 'iron')];
const joint = [tube(point(0, 0.97), point(0, 1.14), 0.036, 0xb99d73, 'iron')];
const arc = Math.PI * radius;
const lap = 2 * (span + arc);

function belt(d: number) {
  const s = d < lap / 2 ? 1 : -1;
  const u = d % (lap / 2);
  const a = Math.max(0, u - span) / radius;
  const x = Math.min(u, span) - span / 2 + radius * Math.sin(a);
  return point(s * x - span / 2, 0, shaft + s * radius * Math.cos(a));
}

function saw(angle: number) {
  const x = throwRadius * Math.sin(angle);
  const z = throwRadius * Math.cos(angle);
  return [
    machine,
    part('gate', frame, point(0, 0, z)),
    part('crank', pin, point(x, 0, shaft + z)),
    part('shaft', nut, point(x, 0, shaft + z)),
    part('motor', nut, point(x - span, 0, shaft + z)),
    ...[0, 1, 2].map((i) =>
      part('belt-' + i, joint, belt((angle * radius + (i * lap) / 3) % lap)),
    ),
  ];
}

const poses = new Map<number, PlacedPart[]>();

function operator(feed: number) {
  const step = Math.round((feed + 1.4) * 16) % 12;
  let pose = poses.get(step);
  if (!pose) {
    pose = guide(point(), 1.12, (step * Math.PI) / 6);
    poses.set(step, pose);
  }
  const at = transform(point(feed + 1.7, -0.95), MILL_SAW, 0);
  return pose.map((p) => ({
    ...p,
    id: 'mill-life:guide:' + p.id,
    position: transform(p.position, at, Math.PI / 2),
    angle: p.angle + Math.PI / 2,
  }));
}

export function millRest(): PlacedPart[] {
  return saw(0);
}

export function millLife(time: number): PlacedPart[] {
  const feed = 1.35 * Math.cos((time * 2 * Math.PI) / MILL_PERIOD);
  return [
    ...saw(time * Math.PI * 3),
    part('carriage', carriage, point(feed)),
    ...operator(feed),
    ...walkWorker(
      'mill-life:porter',
      point(11.9, 8.3),
      point(16.8, 8.3),
      time,
      MILL_PERIOD,
    ),
  ];
}
