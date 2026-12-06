import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { ESTATE } from './worker-estate-layout';
import type { EstateOpening } from './worker-estate-layout';

export function estateEntrance(parent: string, x: number): Part[] {
  return [
    {
      id: `${parent}:door:${x}`,
      parent,
      origin: point(x, 0, ESTATE.base),
      anchors: { entrance: point(0, 0.6), lintel: point(0, 0, 2.8) },
      shapes: [...doorLeaf(), ...fanlight(), ...entranceArch()],
    },
    {
      id: `${parent}:stairs:${x}`,
      parent,
      origin: point(x),
      shapes: [...entranceSteps(), ...stairRails()],
    },
  ];
}
function doorLeaf() {
  return [
    box(-0.6, -0.15, 0, 1.2, 0.16, 2.2, 0x2d4d40),
    ...[-0.59, 0.53].map((x) =>
      box(x, 0.015, 0, 0.06, 0.045, 2.2, 0x365a48, 'platformGreenWood'),
    ),
    ...[0.16, 0.76].map((z) =>
      box(-0.45, 0.025, z, 0.9, 0.028, 0.45, 0x3d604d, 'platformGreenWood'),
    ),
    box(-0.45, 0.025, 1.45, 0.9, 0.022, 0.53, 0x677f75),
    ...[-0.45, 0.43].map((x) =>
      box(x, 0.05, 1.44, 0.035, 0.025, 0.56, 0xe9e5d7),
    ),
    ...[1.44, 1.96].map((z) =>
      box(-0.45, 0.05, z, 0.9, 0.025, 0.035, 0xe9e5d7),
    ),
    box(0.35, 0.065, 1.04, 0.12, 0.025, 0.025, 0x9f9779),
  ];
}
function fanlight() {
  const arc = Array.from({ length: 17 }, (_, i) =>
    point(
      0.6 * Math.cos((i * Math.PI) / 16),
      -0.025,
      2.2 + 0.6 * Math.sin((i * Math.PI) / 16),
    ),
  );
  return [
    surface(arc, 0x4c655b),
    ...[Math.PI / 4, Math.PI / 2, (Math.PI * 3) / 4].map((a) =>
      tube(
        point(0, 0.015, 2.2),
        point(Math.cos(a) * 0.56, 0.015, 2.2 + Math.sin(a) * 0.56),
        0.012,
        0xd8d4c1,
      ),
    ),
    box(-0.6, 0.015, 2.17, 1.2, 0.04, 0.06, 0x365a48),
    ...[-1, 1].map((s) => archSpandrel(s)),
  ];
}
function archSpandrel(side: number) {
  const arc = Array.from({ length: 9 }, (_, i) => {
    const a = (i * Math.PI) / 16;
    return point(side * 0.6 * Math.cos(a), -0.01, 2.2 + 0.6 * Math.sin(a));
  });
  return surface(
    [point(side * 0.6, -0.01, 2.8), point(0, -0.01, 2.8), ...arc.reverse()],
    0xf0e8d2,
    'hutPlaster',
  );
}
function entranceArch() {
  return Array.from({ length: 18 }, (_, i) => {
    const a = (i * Math.PI) / 18,
      b = ((i + 1) * Math.PI) / 18;
    const p = (t: number, r: number) =>
      point(Math.cos(t) * r, 0.07, 2.2 + Math.sin(t) * r);
    return surface(
      [p(a, 0.61), p(a, 0.77), p(b, 0.77), p(b, 0.61)],
      0xe9e4d5,
      'platformStone',
    );
  });
}
function entranceSteps() {
  return Array.from({ length: 5 }, (_, i) =>
    box(
      -1.0,
      0.02,
      0,
      2.0,
      1.85 - i * 0.3,
      (i + 1) * 0.19,
      0xa57c65,
      'hutBrick',
    ),
  );
}
function stairRails() {
  return [-0.95, 0.95].flatMap((x) => [
    tube(point(x, 0.12, 0.95), point(x, 0.12, 1.85), 0.025, 0x4f5650),
    tube(point(x, 1.7, 0.19), point(x, 1.7, 1.05), 0.025, 0x4f5650),
    tube(point(x, 0.12, 1.85), point(x, 1.7, 1.05), 0.028, 0x4f5650),
  ]);
}

const RAIL = 0x4f5650;
type Flight = { half: number; rise: number; steps: number; top: number };
const LANDING = 0.9;
const RUN = 0.28;

function flight(door: EstateOpening): Flight {
  const steps = Math.round(door.z / 0.19);
  return {
    half: door.width / 2 + 0.2,
    rise: door.z / steps,
    steps,
    top: door.z,
  };
}

function rearSteps({ half, rise, steps }: Flight) {
  return Array.from({ length: steps }, (_, i) =>
    box(
      -half,
      0.02,
      0,
      2 * half,
      LANDING + (steps - 1 - i) * RUN,
      (i + 1) * rise,
      0xa57c65,
      'hutBrick',
    ),
  );
}

function rearRails({ half, rise, steps, top }: Flight) {
  const foot = LANDING + (steps - 1) * RUN,
    post = (x: number, y: number, z: number) =>
      tube(point(x, y, z), point(x, y, z + 0.9), 0.022, RAIL),
    rail = (x: number, y0: number, z0: number, y1: number, z1: number) =>
      tube(point(x, y0, z0 + 0.9), point(x, y1, z1 + 0.9), 0.025, RAIL);
  return [-half + 0.05, half - 0.05].flatMap((x) => [
    post(x, LANDING, top),
    post(x, foot, rise),
    rail(x, 0.12, top, LANDING, top),
    rail(x, LANDING, top, foot, rise),
  ]);
}

export function rearStairs(parent: string, door: EstateOpening): Part {
  const f = flight(door);
  return {
    id: `${parent}:rear-stairs:${door.x}`,
    parent,
    origin: point(door.x),
    shapes: [...rearSteps(f), ...rearRails(f)],
  };
}
