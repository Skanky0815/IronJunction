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
      box(side * 2.02, -2.3, 7.9, 0.16, 4.6, 1.8, 0x89765a, 'sawmillBoard'),
    ),
    ...hopperBottom(),
    box(-0.4, -0.4, 6.5, 0.8, 0.8, 0.25, 0x514d43, 'iron'),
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
