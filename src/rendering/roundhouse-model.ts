import { ANGLE, type TablePlan } from '../levels/depot';
import { point, placeAssembly } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, frontFace, surface, tube } from './platform-primitives';
import {
  shedBrick,
  shedStone,
  shedIron,
  withShed,
  SINGLE_ENGINE_SHED,
  SHED_IRON,
} from './engine-shed-layout';
import { shedGate, shedWindow } from './engine-shed-walls';
import { smokeStack } from './engine-shed-roof';

export const roundhouseHalfLength = 14;
const half = roundhouseHalfLength,
  slope = Math.tan(ANGLE / 2),
  eave = 6.2,
  ridge = 8.6;
const spec = { ...SINGLE_ENGINE_SHED, length: half * 2, gateHeight: 5.35 };
const width = (radius: number, x: number) => (radius - x) * slope;
const part = (
  id: string,
  shapes: Part['shapes'],
  x = 0,
  y = 0,
  yaw = 0,
  z = 0,
): Part => ({
  id: 'engine-shed:' + id,
  parent: 'engine-shed',
  origin: point(x, y, z),
  yaw,
  shapes,
});

function portal(w: number) {
  const g = spec.gateWidth / 2,
    h = spec.gateHeight;
  return [
    ...[-1, 1].flatMap((s) => {
      const y = s > 0 ? g : -w;
      return [
        shedStone([half - 0.4, y, 0, 0.46, w - g, 0.5]),
        shedBrick([half - 0.38, y, 0.5, 0.38, w - g, eave - 0.5]),
        shedBrick([half, s > 0 ? w - 0.44 : -w, 0.5, 0.15, 0.44, 5.4]),
        shedStone([half, s > 0 ? w - 0.44 : -w, 5.9, 0.18, 0.44, 0.24]),
      ];
    }),
    shedBrick([half - 0.38, -g, h, 0.38, 2 * g, eave - h]),
    shedStone([half, -g - 0.2, h, 0.11, 2 * g + 0.4, 0.25]),
    shedStone([half + 0.1, -0.21, h - 0.04, 0.08, 0.42, 0.4]),
    shedIron([half, -w, eave - 0.1, 0.14, 2 * w, 0.1]),
  ];
}

function numberPlate() {
  return part(
    'number-plate',
    [
      shedIron([-0.16, -0.31, -0.14, 0.32, 0.24, 0.28]),
      shedIron([-0.43, -0.08, -0.34, 0.86, 0.06, 0.68]),
      frontFace(-0.4, -0.01, -0.31, 0.8, 0, 0.62, 0xf3dfb2),
      frontFace(-0.375, 0, -0.285, 0.75, 0, 0.57, 0x203b34),
    ],
    half + 0.47,
    0,
    -Math.PI / 2,
    spec.gateHeight + 0.35,
  );
}

function rear(w: number) {
  return [
    part('rear', [
      shedStone([-half - 0.05, -w, 0, 0.45, 2 * w, 0.5]),
      shedBrick([-half, -w, 0.5, 0.38, 2 * w, eave - 0.5]),
      shedBrick([-half - 0.15, -w, eave - 0.36, 0.15, 2 * w, 0.36]),
      ...[-1, -0.5, 0, 0.5, 1].map((f) =>
        shedBrick([-half - 0.14, f * (w - 0.24) - 0.22, 0.5, 0.14, 0.44, 5.35]),
      ),
    ]),
    ...[-0.75, -0.25, 0.25, 0.75].map((f) =>
      part(
        'rear-window:' + f,
        shedWindow(2.15, 3.2, 1.8),
        -half,
        w * f,
        Math.PI / 2,
      ),
    ),
  ];
}

function flank(radius: number, s: number) {
  const a = (-s * ANGLE) / 2,
    l = half / Math.cos(a),
    y = s * width(radius, 0);
  return [
    part('side:' + s, sideWall(l, s), 0, y, a),
    ...sideWindows(radius, s, a),
  ];
}

function sideWindows(radius: number, s: number, a: number) {
  const parts: Part[] = [];
  for (let i = -3; i <= 3; i++) {
    const x = i * 4;
    parts.push(
      part(
        'side-window:' + s + ':' + i,
        shedWindow(2.1, 3.2, 1.8),
        x - s * 0.19 * Math.sin(a),
        s * width(radius, x) + s * 0.19 * Math.cos(a),
        a + (s < 0 ? Math.PI : 0),
      ),
    );
  }
  return parts;
}

function sideWall(l: number, s: number) {
  const pier = (i: number) => -l + (i * (2 * l - 0.42)) / 7;
  return [
    shedStone([-l, -0.23, 0, 2 * l, 0.46, 0.5]),
    shedBrick([-l, -0.19, 0.5, 2 * l, 0.38, eave - 0.5]),
    surface(
      [point(-l, 0, eave), point(0, 0, ridge), point(l, 0, eave)],
      0x795d44,
      'hutTimber',
    ),
    ...Array.from({ length: 8 }, (_, i) =>
      shedBrick([pier(i), s * 0.19 - 0.13, 0.5, 0.42, 0.26, 5.65]),
    ),
  ];
}

function cover(radius: number, s: number) {
  const x = s * (half + 0.36),
    w = width(radius, x),
    m = width(radius, 0),
    z = eave - 0.06;
  const end = (f: number) => point(x, f * w, z),
    peak = (f: number) => point(0, f * m, ridge);
  return [
    surface([end(-1), end(1), peak(1), peak(-1)], 0x50514b, 'roofingFelt'),
    shedIron([x - 0.07, -w, z - 0.18, 0.14, 2 * w, 0.18]),
    ...[-1, 1].map((f) =>
      tube(end(f), peak(f), 0.065, SHED_IRON, 'platformIron'),
    ),
    tube(
      point(x, -w + 0.48, 0.24),
      point(x, -w + 0.48, z),
      0.075,
      SHED_IRON,
      'platformIron',
    ),
  ];
}

function monitor(w: number) {
  const q = w - 1;
  return [
    box(-1.3, -q, 8.34, 2.6, 2 * q, 1.04, 0x443b31, 'hutTimber'),
    ...[-1, 1].flatMap((s) => [
      box(s * 1.32 - 0.03, -q, 8.52, 0.06, 2 * q, 0.68, 0x6a8583, 'shedGlass'),
      ...Array.from({ length: 9 }, (_, i) =>
        shedIron([
          s * 1.36 - 0.04,
          -q + (i * q) / 4 - 0.04,
          8.49,
          0.08,
          0.08,
          0.76,
        ]),
      ),
      surface(
        [
          point(0, -q - 0.23, 9.76),
          point(0, q + 0.23, 9.76),
          point(s * 1.6, q + 0.23, 9.36),
          point(s * 1.6, -q - 0.23, 9.36),
        ],
        0x414442,
        'roofingFelt',
      ),
    ]),
  ];
}

export function roundhouseBays(plan: TablePlan) {
  return plan.bays
    .filter((b) => !b.outdoor)
    .sort((a, b) => a.angle - b.angle)
    .map((b) => ({
      ...b,
      radius: plan.radius + (b.length ?? plan.standLength) + 3.5 - half,
    }));
}

export function roundhouseParts(plan: TablePlan, index: number, yaw = 0) {
  const bays = roundhouseBays(plan),
    { radius, angle } = bays[index],
    a = angle + yaw;
  const parts = [bayRoot(radius, a), ...bayBody(radius, index, bays.length)];
  return placeAssembly({ id: 'roundhouse:' + index, parts }, {});
}
function bayRoot(radius: number, a: number): Part {
  return {
    id: 'engine-shed',
    origin: point(-radius * Math.cos(a), -radius * Math.sin(a)),
    yaw: a,
    shapes: [],
    anchors: {
      gate: point(half),
      trackEnd: point(-half + 3.5),
      ridge: point(0, 0, ridge),
    },
  };
}
function bayBody(radius: number, index: number, count: number) {
  return [
    part('portal', portal(width(radius, half))),
    numberPlate(),
    ...withShed(spec, shedGate),
    ...rear(width(radius, -half)),
    ...(index === 0 ? flank(radius, 1) : []),
    ...(index === count - 1 ? flank(radius, -1) : []),
    part('roof', [
      ...cover(radius, -1),
      ...cover(radius, 1),
      ...monitor(width(radius, 0)),
    ]),
    ...[-8, 8].map((x) =>
      part(
        'roof-stack:' + x,
        smokeStack(),
        x,
        0,
        0,
        ridge - (8 * (ridge - eave)) / half - 0.18,
      ),
    ),
  ];
}
