import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { postWindowWall } from './pwpost-windows';
import { PWPOST as P, PWPOST_DOORS, pwpostPart } from './pwpost-spec';
export function pwpostDoors(
  open = 0,
  doorSide = 0,
  centres = PWPOST_DOORS,
): Part[] {
  return [-1, 1].flatMap((side) =>
    centres.flatMap((x, pair) =>
      [-1, 1].map((leaf) => {
        const hinge = point(x + leaf * 0.59, side * 1.48);
        const start = leaf < 0 ? x - 0.59 : x;
        return {
          ...pwpostPart(
            `door:${side}:${pair}:${leaf}`,
            doorShapes(start, side).map((s) => relativePostShape(s, hinge)),
            hinge,
          ),
          yaw:
            !doorSide || doorSide === side
              ? -side * leaf * Math.max(0, Math.min(1, open)) * Math.PI * 0.43
              : 0,
          drive: `postDoor:${side}:${pair}:${leaf}`,
          anchors: {
            hinge: point(0, 0, 1.3),
            handle: point(-leaf * 0.49, side * 0.045, 1.84),
          },
        };
      }),
    ),
  );
}
function doorShapes(x: number, side: number) {
  const y = side * 1.48;
  return [
    ...postWindowWall(x, x + 0.59, side, x + 0.11, 0.34, true),
    box(x, y - 0.03, 1.3, 0.025, 0.06, 2.05, P.dark),
    box(x + 0.565, y - 0.03, 1.3, 0.025, 0.06, 2.05, P.dark),
    tube(
      point(x + 0.47, y + side * 0.05, 1.75),
      point(x + 0.47, y + side * 0.05, 1.98),
      0.015,
      P.black,
    ),
    ...[1.6, 2.95].map((z) =>
      box(x + 0.01, y - 0.045, z, 0.07, 0.09, 0.04, P.black),
    ),
  ];
}
export function relativePostShape(
  s: Part['shapes'][number],
  origin: Vec3,
): Part['shapes'][number] {
  const shift = (p: Vec3) =>
    point(p.x - origin.x, p.y - origin.y, p.z - origin.z);
  if (s.kind === 'surface') return { ...s, points: s.points.map(shift) };
  if (s.kind === 'tube') return { ...s, from: shift(s.from), to: shift(s.to) };
  return { ...s, from: shift(s.from) };
}
