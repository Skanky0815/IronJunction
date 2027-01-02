import { brakeCabInterior } from './brake-cab-interior';
import { parcel } from './cargo-parcel';
import { luggageCrate, CRATE_SIZES } from './luggage-crate';
import { point as p, type Vec3, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { wagonDoorStep, wagonEndStep } from './goods-wagon-steps';
import { sideWallWithOpening } from './wagon-glass';
import { pane } from './bay-express';
import { cap } from './local-roof-cap';
import { createLegends, wallSpec } from './lettering/lettering';
import type { Container } from './scene';
import { oldPost } from '../shared/bay-local-spec';

import type { Vehicle } from '../shared/types';
import type { CargoDoors } from '../simulation/cargo-doors';
export function postMotion(v: Vehicle, loaded: boolean, cargo: CargoDoors) {
  const room: 1 | -1 = cargo.room ?? (v.cargo === 'Post' ? 1 : -1);
  return { loaded: loaded && cargo.door > 0, cargo: { ...cargo, room } };
}
const sides = [-1, 1],
  iron = 0x262a28,
  wood = 0x885938,
  grey = 0x99978c,
  cream = 0xffe6bc;
const paint = (d: number) => (d < 0 ? 0x744436 : 0x304c40);
const part = (id: string, shapes: Part['shapes'], origin = p()): Part => ({
  id: 'local:' + id,
  parent: 'local',
  shapes,
  origin,
});
const doorX = (d: number) => d * oldPost.doorOffset;
const roofZ = (y: number) => 3.56 - 0.16 * y * y;
export function postMarks(a: Record<string, Vec3>) {
  for (const k of Object.keys(a))
    if (/^(gangway|door|boarding|step|gate):/.test(k)) delete a[k];
  for (const s of sides) {
    a['loading:0:' + s] = a['post:' + s] = p(doorX(1), s * 1.3, 1.21);
    a['loading:1:' + s] = a['baggage:' + s] = p(doorX(-1), s * 1.3, 1.21);
  }
  a['cargo:luggage'] = p(doorX(-1), 0, 1.21);
  a['cargo:post'] = p(doorX(1), 0, 1.21);
  oldPost.lamps.forEach((x, i) => (a['lamp:' + i] = p(x, 0, 3.56)));
  return a;
}
function wallSpecFor(s: number, d: number, from: number, to: number) {
  return {
    at: s * 1.26 - 0.04,
    depth: 0.08,
    from,
    to,
    bottom: 1.205,
    top: 3.26,
    color: paint(d),
    material: 'coachPaint' as const,
  };
}
function handle(x: number, s: number) {
  return [
    tube(p(x, s * 1.37, 1.43), p(x, s * 1.37, 2.11), 0.022, iron),
    ...[1.43, 2.11].map((z) =>
      tube(p(x, s * 1.3, z), p(x, s * 1.37, z), 0.022, iron),
    ),
  ];
}
function gable(d: number) {
  return Array.from({ length: 12 }, (_, i) => {
    const a = (i - 6) * 0.215,
      b = a + 0.215;
    return surface(
      [p(0, a, 3.25), p(0, b, 3.25), p(0, b, roofZ(b)), p(0, a, roofZ(a))],
      paint(d),
      'coachPaint',
    );
  });
}
function panel(
  s: number,
  d: number,
  from: number,
  to: number,
  window?: number,
) {
  const opts = wallSpecFor(s, d, from, to);
  if (window === undefined) return sideWallWithOpening(opts, []);
  return [
    ...sideWallWithOpening(opts, {
      from: window - 0.32,
      to: window + 0.32,
      bottom: 2.16,
      top: 2.94,
    }),
    ...pane(window, 0.64, s * 1.3, 2.16, 2.94, false, wood),
    ...[-2, -1, 0, 1, 2].map((i) =>
      tube(
        p(window + i * 0.1, s * 1.324, 2.16),
        p(window + i * 0.1, s * 1.324, 2.94),
        0.012,
        iron,
      ),
    ),
  ];
}
function leaf(s: number, d: number, h: number) {
  const a = h < 0 ? 0 : -0.6;
  const shapes = [
    box(a, -0.04, 1.21, 0.6, 0.08, 0.94, paint(d), 'coachPaint'),
    box(a, -0.04, 2.94, 0.6, 0.08, 0.31, paint(d), 'coachPaint'),
    ...[a, a + 0.52].map((x) =>
      box(x, -0.04, 2.15, 0.08, 0.08, 0.79, paint(d)),
    ),
    ...pane(a + 0.3, 0.44, s * 0.04, 2.15, 2.94, false, wood),
    ...[1.46, 2.03, 3.04].map((z) =>
      box(-h * 0.14 - 0.14, s * 0.054 - 0.014, z, 0.28, 0.028, 0.045, iron),
    ),
    tube(
      p(-h * 0.5, s * 0.09, 1.74),
      p(-h * 0.5, s * 0.09, 1.99),
      0.018,
      cream,
    ),
  ];
  return {
    ...part(
      'freight:' + s + ':' + h + ':old:' + d,
      shapes,
      p(doorX(d) + h * 0.6, s * 1.265),
    ),
    anchors: { hinge: p(0, 0, 1.21) },
  };
}
function flank(s: number, d: number) {
  const x = doorX(d),
    edge = d * oldPost.half;
  return [
    part('old:wall:' + s + ':' + d, [
      ...panel(
        s,
        d,
        Math.min(edge, x + d * 0.6),
        Math.max(edge, x + d * 0.6),
        d * 2.67,
      ),
      ...panel(s, d, Math.min(0, x - d * 0.6), Math.max(0, x - d * 0.6)),
      ...[edge - d * 0.05, x - 0.626, x + 0.626, d * 0.025].map((u) =>
        box(u - 0.022, s * 1.31 - 0.016, 1.21, 0.044, 0.032, 2.05, iron),
      ),
      ...[1.235, 3.21].map((z) =>
        box(Math.min(edge, 0), s * 1.31 - 0.018, z, 3.4, 0.036, 0.05, iron),
      ),
      ...handle(x + d * 0.7, s),
    ]),
    part('old:step:' + s + ':' + d, wagonDoorStep(1.46, s, 1.23), p(x)),
    ...sides.map((h) => leaf(s, d, h)),
  ];
}
function end(d: number) {
  const x = d * 3.4;
  return part(
    'old:end:' + d,
    [
      box(
        d < 0 ? 0 : -0.08,
        -1.22,
        1.205,
        0.08,
        2.44,
        2.055,
        paint(d),
        'coachPaint',
      ),
      ...[-1, 0, 1].map((i) =>
        box(-0.02, i * 0.92 - 0.03, 1.21, 0.04, 0.06, 2.05, iron),
      ),
      ...wagonEndStep(d, d, { x: 0, y: 1.19 }),
      ...gable(d),
    ],
    p(x),
  );
}
function roof() {
  return part('old:roof', [
    ...Array.from({ length: 14 }, (_, i) => {
      const a = (i - 7) * 0.2,
        b = a + 0.2;
      return surface(
        [
          p(-3.49, a, roofZ(a)),
          p(3.49, a, roofZ(a)),
          p(3.49, b, roofZ(b)),
          p(-3.49, b, roofZ(b)),
        ],
        grey,
      );
    }),
    ...sides.map((s) =>
      box(-3.49, s * 1.39 - 0.025, 3.19, 6.98, 0.05, 0.07, grey),
    ),
    ...oldPost.lamps.flatMap((x) => cap(x, true)),
  ]);
}
function inside() {
  return part('old:interior', [
    box(-3.31, -1.22, 1.205, 6.62, 2.44, 0.035, wood, 'timber'),
    box(-0.03, -1.22, 1.24, 0.06, 2.44, 2.05, wood, 'timber'),
    box(2.84, -1.18, 1.24, 0.47, 2.36, 0.86, wood, 'timber'),
    ...[0, 1, 2, 3].map((i) =>
      box(3.03, -1.18, 2.1 + i * 0.2, 0.28, 2.36, 0.03, wood),
    ),
    ...[-2, -1, 0, 1, 2].map((i) =>
      box(3.03, i * 0.4 - 0.015, 2.1, 0.28, 0.03, 0.6, wood),
    ),
    tube(p(-2.87, 0, 1.24), p(-2.87, 0, 2.135), 0.025, iron),
    tube(p(-2.87, -0.17, 2.135), p(-2.87, 0.17, 2.135), 0.018, iron),
  ]);
}
function freight(d: number) {
  return [0.5, 1.37].map((x, i) =>
    part(
      'parcels:old:' + d + ':' + i,
      [
        ...luggageCrate('medium'),
        ...parcel(0.08, 0.04, CRATE_SIZES.medium.height),
      ],
      p(x * d, 0, 1.24),
    ),
  );
}
export function postParts(open: boolean, loaded: boolean) {
  return [
    ...sides.flatMap((s) => sides.flatMap((d) => flank(s, d))),
    ...sides.map(end),
    inside(),
    brakeCabInterior(
      'local:brake-interior',
      'local',
      p(-2.51, 0, 1.24),
      Math.PI,
    ),
    ...(loaded ? sides.flatMap(freight) : []),
    ...(open ? [] : [roof()]),
  ];
}
export function postLettering(
  car: Container,
  angle: number,
  flat: boolean,
  number = oldPost.number,
) {
  const labels = createLegends(car, flat, 0.12);
  for (const s of sides)
    for (const d of sides)
      labels.add(
        { text: d < 0 ? 'G.O.E.' : 'Post', fill: cream, anchor: [0.5, 0.5] },
        wallSpec(p(d * 2.67, 1.313 * s, 1.78), angle, s, 0.15 / 32),
      );
  for (const s of sides)
    labels.add(
      { text: number, fill: cream, anchor: [0.5, 0.5] },
      wallSpec(p(-2.67, 1.313 * s, 1.54), angle, s, 0.115 / 32),
    );
  labels.mount();
}
