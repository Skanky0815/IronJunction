import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';

export const CROSSING_WINCH_OUTLET = point(0, -0.2, 0.12);

export const WINCH_HEIGHT = 0.85;
export const barrierAngle = (open: number) => open * Math.PI * 0.46;

const IRON = 0x4e5750;
const part = (id: string, shapes: Part['shapes']): Part => ({
  id,
  origin: point(),
  shapes,
});

export function crossingBarrierParts(open: number, length = 5.8): Part[] {
  const angle = barrierAngle(open);
  return [
    part('barrier:foot', [
      box(-0.4, -0.4, 0, 0.8, 0.8, 0.15, 0x99917d, 'platformStone'),
    ]),
    part('barrier:stand', stand()),
    {
      ...part('barrier:boom', boom(angle, length)),
      anchors: {
        pivot: point(0, 0, 1.05),
        tip: pitched(length, 0, 0, angle),
        wire: point(0, -0.28, 0.18),
      },
    },
    part('barrier:catch', [
      box(length - 0.35, -0.09, 0, 0.16, 0.18, 0.99, IRON, 'platformIron'),
      box(length - 0.41, -0.17, 0.98, 0.28, 0.34, 0.05, IRON),
    ]),
  ];
}

function stand(): Part['shapes'] {
  return [
    ...[-1, 1].map((side) =>
      box(
        -0.14,
        side * 0.22 - 0.04,
        0.15,
        0.28,
        0.08,
        1.12,
        IRON,
        'platformIron',
      ),
    ),
    tube(
      point(0, -0.32, 1.05),
      point(0, 0.32, 1.05),
      0.11,
      0x72786c,
      'platformIron',
    ),
    box(-0.25, -0.3, 0.25, 0.5, 0.6, 0.38, IRON, 'platformIron'),
  ];
}

function pitched(x: number, y: number, z: number, a: number): Vec3 {
  return point(
    x * Math.cos(a) - z * Math.sin(a),
    y,
    1.05 + x * Math.sin(a) + z * Math.cos(a),
  );
}

function boom(angle: number, length: number): Part['shapes'] {
  const weight = pitched(-0.8, 0, -0.08, angle);
  return [
    ...boomStrips(angle, length),
    ...beamSegment(-1.15, 0, angle, IRON),
    box(
      weight.x - 0.26,
      -0.27,
      weight.z - 0.22,
      0.52,
      0.54,
      0.44,
      0x363c36,
      'platformIron',
    ),
    tube(
      pitched(0.15, 0, 0.25, angle),
      pitched(length * 0.78, 0, 0.08, angle),
      0.018,
      IRON,
    ),
  ];
}

function beamSegment(start: number, end: number, angle: number, color: number) {
  const corner = (x: number, y: number, z: number) => pitched(x, y, z, angle);
  const section = (x: number) => {
    const h = Math.max(0.06, 0.105 - Math.max(0, x) * 0.006);
    return [
      corner(x, -0.065, -h),
      corner(x, 0.065, -h),
      corner(x, 0.065, h),
      corner(x, -0.065, h),
    ];
  };
  const a = section(start),
    b = section(end);
  return [
    surface(a, color),
    surface(b, color),
    ...a.map((p, i) =>
      surface([p, a[(i + 1) % 4], b[(i + 1) % 4], b[i]], color),
    ),
  ];
}

export function crossingWinchParts(crank = 0): Part[] {
  return [
    part('winch:base', winchBase()),
    {
      ...part('winch', winchShapes(crank)),
      anchors: {
        crank: crossingWinchGrip(crank),
        wireOutlet: CROSSING_WINCH_OUTLET,
      },
    },
  ];
}

function boomStrips(angle: number, length: number) {
  const edges = [0, length * 0.25, length * 0.75, length];
  return [0x9c4333, 0xeee7d4, 0x9c4333].flatMap((color, i) =>
    beamSegment(edges[i], edges[i + 1], angle, color),
  );
}

function winchBase(): Part['shapes'] {
  return [
    box(-0.35, -0.3, 0, 0.7, 0.6, 0.12, 0x99917d, 'platformStone'),
    ...[-1, 1].map((side) =>
      box(-0.13, side * 0.18, 0.12, 0.26, 0.06, 0.92, IRON, 'platformIron'),
    ),
    tube(
      point(0, -0.3, WINCH_HEIGHT),
      point(0, 0.4, WINCH_HEIGHT),
      0.14,
      IRON,
      'platformIron',
    ),
  ];
}

function winchShapes(crank: number): Part['shapes'] {
  return [
    tube(
      point(0, 0.42, WINCH_HEIGHT),
      crossingWinchGrip(crank, 0.42),
      0.035,
      IRON,
    ),
    tube(
      crossingWinchGrip(crank, 0.42),
      crossingWinchGrip(crank),
      0.045,
      0x5d4935,
      'hutTimber',
    ),
  ];
}

export function crossingWinchGrip(crank: number, y = 0.64) {
  return point(
    Math.cos(crank) * 0.28,
    y,
    WINCH_HEIGHT + Math.sin(crank) * 0.28,
  );
}
