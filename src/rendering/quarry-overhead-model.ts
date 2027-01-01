import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
export const OVERHEAD_CLEARANCE = 6.5;
export const OVERHEAD_BIN_X = [-4.5, 0, 4.5] as const;
export const overheadPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({
  id: `quarry:overhead:${id}`,
  parent: 'quarry',
  origin,
  shapes,
});
export function overheadSiloParts(): Part[] {
  return [
    ...[-1, 1].map((side) =>
      overheadPart(`supports:${side}`, supports(), point(0, side * 2.7)),
    ),
    ...OVERHEAD_BIN_X.map((x, i) =>
      overheadPart(`hopper:${i}`, hopper(), point(x)),
    ),
    overheadPart('walkway', walkway()),
    overheadPart('bearers', [
      ...[-6.75, -2.25, 2.25, 6.75].map((x) =>
        box(x - 0.13, -2.83, 7.44, 0.26, 5.66, 0.24, 0x514735, 'sawmillBeam'),
      ),
      ...[-1, 1].map((s) =>
        box(
          -6.9,
          s * 2.15 - 0.13,
          7.68,
          13.8,
          0.26,
          0.22,
          0x62513d,
          'sawmillBeam',
        ),
      ),
    ]),
  ];
}
function supports() {
  return [
    ...[-6.75, -2.25, 2.25, 6.75].map((x) =>
      box(x - 0.1, -0.1, 0, 0.2, 0.2, 9.3, 0x514735, 'sawmillBeam'),
    ),
    box(-6.9, -0.14, 9.05, 13.8, 0.28, 0.25, 0x514735, 'sawmillBeam'),
    ...[-6.75, -2.25, 2.25].map((x) =>
      tube(
        point(x, 0, 0.35),
        point(x + 4.5, 0, 7.2),
        0.065,
        0x514735,
        'sawmillBeam',
      ),
    ),
    ...[-6.75, -2.25, 2.25, 6.75].map((x) =>
      box(x - 0.24, -0.24, 0, 0.48, 0.48, 0.2, 0xa16b50, 'hutBrick'),
    ),
  ];
}
function hopper() {
  return [
    box(-2.1, -2.3, 7.9, 4.2, 0.16, 1.8, 0x89765a, 'sawmillBoard'),
    box(-2.1, 2.14, 7.9, 4.2, 0.16, 1.8, 0x89765a, 'sawmillBoard'),
    ...[-1, 1].map((side) =>
      box(
        side * 2.02 - 0.08,
        -2.3,
        7.9,
        0.16,
        4.6,
        1.8,
        0x89765a,
        'sawmillBoard',
      ),
    ),
    ...hopperBottom(),
    ...throat(),
    ...straps(),
  ];
}
function hopperBottom() {
  const top = [
    point(-2.02, -2.22, 7.9),
    point(2.02, -2.22, 7.9),
    point(2.02, 2.22, 7.9),
    point(-2.02, 2.22, 7.9),
  ];
  const bottom = [
    point(-0.4, -0.4, 6.7),
    point(0.4, -0.4, 6.7),
    point(0.4, 0.4, 6.7),
    point(-0.4, 0.4, 6.7),
  ];
  return top.map((p, i) =>
    surface(
      [p, top[(i + 1) % 4], bottom[(i + 1) % 4], bottom[i]],
      0x625746,
      'sawmillBoard',
    ),
  );
}
function walkway() {
  return [
    box(-7.2, -3.3, 9, 14.4, 0.7, 0.15, 0x81705a, 'hutTimber'),
    ...Array.from({ length: 9 }, (_, i) =>
      tube(
        point(-7 + i * 1.75, -3.25, 9.15),
        point(-7 + i * 1.75, -3.25, 10.15),
        0.026,
        0x4b4940,
      ),
    ),
    ...[9.6, 10.15].map((z) =>
      tube(point(-7.1, -3.25, z), point(7.1, -3.25, z), 0.025, 0x4b4940),
    ),
  ];
}
export function placedOverheadSilo(angle = 0) {
  const root: Part = {
    id: 'quarry',
    origin: point(),
    shapes: [],
    anchors: {
      ground: point(),
      outlet: point(0, 0, 6.5),
      clearance: point(0, 0, 6.5),
    },
  };
  return placeAssembly(
    { id: 'quarry:overhead', parts: [root, ...overheadSiloParts()] },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}

function throat() {
  const z = OVERHEAD_CLEARANCE;
  return [-1, 1].flatMap((s) => [
    box(-0.44, s * 0.4 - 0.04, z + 0.05, 0.88, 0.08, 0.19, 0x423e37, 'iron'),
    box(s * 0.4 - 0.04, -0.36, z + 0.05, 0.08, 0.72, 0.19, 0x423e37, 'iron'),
    box(-0.48, s * 0.46 - 0.03, z, 1.88, 0.06, 0.095, 0x302f2b, 'iron'),
    box(-0.48, s * 0.42 - 0.045, z + 0.18, 0.96, 0.09, 0.06, 0x71624e, 'iron'),
  ]);
}
function straps() {
  return [-1, 1].flatMap((s) => [
    ...[7.94, 9.54].flatMap((z) => [
      box(-2.14, s * 2.32 - 0.025, z, 4.28, 0.05, 0.11, 0x474639, 'iron'),
      box(s * 2.12 - 0.025, -2.3, z, 0.05, 4.6, 0.11, 0x474639, 'iron'),
    ]),
    ...[-1.85, 0, 1.85].map((x) =>
      box(x - 0.05, s * 2.315 - 0.02, 7.92, 0.1, 0.04, 1.78, 0x514839, 'iron'),
    ),
  ]);
}
