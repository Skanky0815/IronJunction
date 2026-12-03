import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';

const PIVOT = point(0.52, 0, 0.26);
const REST = -Math.PI * 0.39;
export function handSwitchParts(progress: number, side: 1 | -1 = 1): Part[] {
  const angle = REST * (1 - 2 * progress);
  return [
    {
      id: 'hand-switch-base',
      parent: 'switch-lantern',
      origin: point(),
      yaw: side < 0 ? Math.PI : 0,
      shapes: [],
    },
    handPart('bock', bockShapes(), {
      pivot: PIVOT,
      rod: point(0.52, -0.17, 0.12),
    }),
    handPart('lever', leverShapes(angle), {
      handle: leverPoint(0, 0.86, angle),
      weight: leverPoint(0, 0.53, angle),
    }),
    handPart('crank', crankShapes(progress), {
      linkage: point(0.52, -0.17, 0.12),
    }),
  ];
}
function handPart(
  id: string,
  shapes: Part['shapes'],
  anchors: Part['anchors'],
): Part {
  return {
    id: `hand-switch-${id}`,
    parent: 'hand-switch-base',
    origin: point(0.6, 0, 0),
    shapes,
    anchors,
  };
}
function leverShapes(angle: number) {
  const handle = leverPoint(0, 0.86, angle);
  return [
    tube(PIVOT, handle, 0.022, 0x48513f),
    tube(
      point(handle.x, -0.08, handle.z),
      point(handle.x, 0.08, handle.z),
      0.035,
      0x262d25,
    ),
    ...weightShapes(angle),
  ];
}
function bockShapes(): Part['shapes'] {
  return [
    box(-0.2, -0.25, 0, 1.05, 0.5, 0.055, 0x615e4c, 'platformWeatheredWood'),
    box(0.28, -0.18, 0.055, 0.48, 0.36, 0.035, 0x49513f),
    ...[-1, 1].flatMap((side) => [
      tube(
        point(0.31, side * 0.12, 0.09),
        point(0.52, side * 0.08, 0.26),
        0.025,
        0x505b47,
      ),
      tube(
        point(0.73, side * 0.12, 0.09),
        point(0.52, side * 0.08, 0.26),
        0.025,
        0x505b47,
      ),
      box(0.29, side * 0.14 - 0.015, 0.09, 0.035, 0.035, 0.018, 0x9c9b82),
      box(0.71, side * 0.14 - 0.015, 0.09, 0.035, 0.035, 0.018, 0x9c9b82),
    ]),
    tube(point(0.52, -0.115, 0.26), point(0.52, 0.115, 0.26), 0.035, 0x89917b),
  ];
}
function leverPoint(x: number, z: number, angle: number, y = 0): Vec3 {
  return point(
    PIVOT.x + x * Math.cos(angle) + z * Math.sin(angle),
    y,
    PIVOT.z - x * Math.sin(angle) + z * Math.cos(angle),
  );
}
function weightShapes(angle: number) {
  return [
    ...weightShell(angle),
    ...[-1, 1].map((side) =>
      surface(weightPaint(angle, side * 0.034), 0xe7e2cf, 'stationPaint'),
    ),
    tube(
      leverPoint(0, 0.53, angle, -0.044),
      leverPoint(0, 0.53, angle, 0.044),
      0.025,
      0x888d77,
    ),
  ];
}
function weightShell(angle: number) {
  const ring = Array.from({ length: 32 }, (_, i) =>
    point(
      0.16 * Math.cos((i * Math.PI) / 16),
      0,
      0.53 + 0.16 * Math.sin((i * Math.PI) / 16),
    ),
  );
  const at = (p: Vec3, y: number) => leverPoint(p.x, p.z, angle, y);
  return [
    surface(
      ring.map((p) => at(p, -0.032)),
      0x242c24,
    ),
    surface(
      ring.map((p) => at(p, 0.032)),
      0x30392d,
    ),
    ...weightRim(ring, angle),
  ];
}
function weightRim(ring: Vec3[], angle: number) {
  const at = (p: Vec3, y: number) => leverPoint(p.x, p.z, angle, y);
  return ring.map((p, i) =>
    surface(
      [
        at(p, -0.032),
        at(ring[(i + 1) % 32], -0.032),
        at(ring[(i + 1) % 32], 0.032),
        at(p, 0.032),
      ],
      0x4b5543,
    ),
  );
}
function weightPaint(angle: number, y: number) {
  const points = Array.from({ length: 17 }, (_, i) => {
    const theta = REST + (i * Math.PI) / 16;
    return leverPoint(
      0.151 * Math.cos(theta),
      0.53 + 0.151 * Math.sin(theta),
      angle,
      y,
    );
  });
  return points;
}
function crankShapes(progress: number): Part['shapes'] {
  const stroke = (progress - 0.5) * 0.14;
  return [
    tube(
      point(0.52, 0, 0.26),
      point(0.52 + stroke, -0.17, 0.12),
      0.017,
      0x646e58,
    ),
    tube(
      point(0.52 + stroke, -0.17, 0.12),
      point(-0.6, -0.17 + stroke, 0.12),
      0.016,
      0x747d66,
    ),
    tube(
      point(-0.6, -0.17 + stroke, 0.12),
      point(-0.6, 0, 0.19),
      0.018,
      0x606b53,
    ),
  ];
}
