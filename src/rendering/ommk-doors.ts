import { steelDoorLeaf, steelDoorHandle } from './steel-door-leaf';
import { ommkHinge, ommkDropHinge } from './ommk-hinges';
import { ommkWood } from './ommk-panels';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { interior } from './ommk-panels';
import { OMMK, ommkPart, ommkSpec, type OmmkVariant } from './ommk-spec';
export function ommkDoors(
  v: OmmkVariant,
  open = 0,
  lower = open,
  doorSide = 0,
) {
  const spec = ommkSpec(v);
  return spec.high
    ? highDoors(spec.top, open, lower, doorSide)
    : [-1, 1].flatMap((side) =>
        [-1, 1].map((leaf) => ({
          ...ommkPart(
            `door:${side}:${leaf}`,
            steelDoorLeaf(side, leaf, 0.75, spec.height, OMMK.inside),
            point(leaf * 0.75, side * 1.4, OMMK.floor),
          ),
          yaw: side === -doorSide ? 0 : -leaf * side * open * Math.PI * 0.48,
          anchors: {
            hinge: point(),
            handle: steelDoorHandle(side, leaf, 0.75),
          },
        })),
      );
}
function highDoors(top: number, open: number, lower: number, doorSide: number) {
  return [-1, 1].flatMap((side) =>
    [-1, 1].flatMap((bay) => {
      const x = -0.35 + bay * 1.6;
      return [
        ...[-1, 1].map((leaf) =>
          ommkHinge(
            `upper-hatch:${side}:${bay}:${leaf}`,
            upperHatch(x, side, top, leaf),
            point(x + leaf * 0.78, side * 1.47, top - 0.92),
            side === -doorSide ? 0 : -leaf * side * open * Math.PI * 0.48,
          ),
        ),
        ommkDropHinge(
          `lower-hatch:${side}:${bay}`,
          lowerHatch(x, side, top),
          point(x, side * 1.395, OMMK.floor),
          side === -doorSide ? 0 : -side * lower * Math.PI * 0.72,
        ),
        hatchLintel(x, side, top),
      ];
    }),
  );
}
function lowerHatch(x: number, side: number, top: number) {
  const height = top - 0.92 - OMMK.floor;
  return [
    ...ommkWood(x - 0.77, 1.54, side, height),
    ...[OMMK.floor + 0.02, top - 0.99].map((z) =>
      box(x - 0.77, side * 1.46 - 0.025, z, 1.54, 0.05, 0.07, OMMK.iron),
    ),
    ...[-0.58, 0.58].map((dx) =>
      tube(
        point(x + dx - 0.09, side * 1.46, OMMK.floor + 0.035),
        point(x + dx + 0.09, side * 1.46, OMMK.floor + 0.035),
        0.04,
        OMMK.black,
      ),
    ),
  ];
}
function upperHatch(x: number, s: number, top: number, leaf: number) {
  const bottom = top - 0.92,
    start = leaf < 0 ? x - 0.77 : x + 0.01,
    y = s * 1.445 - 0.025;
  return [
    interior(
      box(start, y, bottom, 0.76, 0.05, 0.86, 0x995d49),
      s > 0 ? 'yMin' : 'yMax',
    ),
    ...[start, start + 0.72].map((px) =>
      box(px, y + s * 0.045, bottom, 0.04, 0.035, 0.86, OMMK.iron),
    ),
    ...[bottom, top - 0.1].map((z) =>
      box(start, y + s * 0.045, z, 0.76, 0.035, 0.04, OMMK.iron),
    ),
    ...upperFittings(x, s, bottom, leaf),
    ...hatchRivets(start, s, bottom),
  ];
}
function hatchRivets(start: number, side: number, bottom: number) {
  return [0.07, 0.69].flatMap((dx) =>
    Array.from({ length: 5 }, (_, i) =>
      tube(
        point(start + dx, side * 1.5, bottom + 0.09 + i * 0.15),
        point(start + dx, side * 1.515, bottom + 0.09 + i * 0.15),
        0.014,
        0xba8367,
      ),
    ),
  );
}
function upperFittings(x: number, side: number, bottom: number, leaf: number) {
  return [
    ...[0.16, 0.68].map((z) =>
      tube(
        point(x + leaf * 0.78, side * 1.47, bottom + z - 0.06),
        point(x + leaf * 0.78, side * 1.47, bottom + z + 0.06),
        0.04,
        OMMK.black,
      ),
    ),
    tube(
      point(x + leaf * 0.12, side * 1.53, bottom + 0.3),
      point(x + leaf * 0.12, side * 1.53, bottom + 0.53),
      0.018,
      OMMK.black,
    ),
  ];
}

function hatchLintel(x: number, side: number, top: number) {
  return ommkPart(`hatch-lintel:${side}:${x}`, [
    box(
      x - 0.77,
      side * 1.395 - 0.035,
      top - 0.06,
      1.54,
      0.07,
      0.06,
      OMMK.brown,
      'wagonWood',
    ),
  ]);
}
