import { quarryPlantChimneys } from './quarry-plant-chimneys';
import { quarryBandPorts } from './quarry-band-ports';
import { buildingDoor } from './building-openings';
import { buildingStoneSteps } from './building-masonry';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { quarryCrusherParts, quarryWorkshopParts } from './quarry-buildings';
import { quarryConveyorParts } from './quarry-conveyors';
import { box, tube, surface } from './platform-primitives';
import { STOCK_STEPS } from './stock-levels';
const part = (id: string, shapes: Part['shapes'], origin = point()): Part => ({
  id: `quarry:plant:${id}`,
  parent: 'quarry',
  origin,
  shapes,
});
export function quarryPlantParts(): Part[] {
  return [
    ...quarryCrusherParts().map((p) => shift(p, -5, -11)),
    ...quarryWorkshopParts().map((p) => shift(p, -4, -15)),
    ...quarryConveyorParts(),
    ...entrances(),
    ...quarryBandPorts(),
    ...quarryPlantChimneys(),
    {
      ...part('ladder', ladder()),
      anchors: {
        foot: point(9.4, -2.95, 0.2),
        landing: point(7.3, -2.95, 9.15),
      },
    },
    ...gravelStockParts(STOCK_STEPS),
    part('retaining-wall', [
      box(-28, -17, 0, 8, 0.35, 1.6, 0xa16b50, 'hutBrick'),
    ]),
  ];
}
const HEAPS = [point(-1, -9), point(6, -9.6), point(-27, -11.5), point(5, -15)];
const HEAP_SCALES = [
  [],
  [0.7],
  [1.1, 0.7],
  [1.4, 1.1, 1],
  [1.5, 1.4, 1.2, 1.3],
];
export const GRAVEL_STOCK_PREFIX = 'quarry:plant:stock:';
export const gravelStockParts = (level: number) =>
  HEAP_SCALES[level].map((scale, i) =>
    part(`stock:${i}`, stockpile(scale), HEAPS[i]),
  );
const shift = (p: Part, x: number, y: number): Part => ({
  ...p,
  origin: point(p.origin.x + x, p.origin.y + y, p.origin.z),
});
function ladder() {
  const at = (t: number, side: number) =>
    point(9.4 - 2.1 * t, -2.95 + side * 0.28, 0.2 + 8.95 * t);
  return [
    ...[-1, 1].map((side) =>
      tube(at(0, side), at(1.11, side), 0.035, 0x514d43, 'iron'),
    ),
    ...Array.from({ length: 31 }, (_, i) =>
      tube(at(i / 31, -1), at(i / 31, 1), 0.026, 0x514d43, 'iron'),
    ),
    box(7.05, -3.3, 9, 0.25, 0.7, 0.15, 0x81705a, 'hutTimber'),
    ...[-1, 1].map((side) =>
      tube(
        point(7.1, -2.95 + side * 0.28, 9),
        point(7.3, -2.95 + side * 0.28, 9),
        0.035,
        0x514d43,
        'iron',
      ),
    ),
  ];
}
function stockpile(scale = 1) {
  const ring = (i: number, z = 0, radius = 1) =>
    point(
      Math.cos((i * Math.PI) / 6) * 2.8 * scale * radius,
      Math.sin((i * Math.PI) / 6) * 2 * scale * radius,
      z * scale,
    );
  return [
    ...Array.from({ length: 12 }, (_, i) =>
      surface(
        [ring(i), ring(i + 1), ring(i + 1, 1.1, 0.35), ring(i, 1.1, 0.35)],
        0x818b95,
        'quarryBallast',
      ),
    ),
    surface(
      Array.from({ length: 12 }, (_, i) => ring(i, 1.1, 0.35)),
      0x818b95,
      'quarryBallast',
    ),
  ];
}

function entrances(): Part[] {
  return [
    part('crusher-steps', buildingStoneSteps(1.3, 0.3, 0.75), point(-17, -8.4)),
    {
      ...part('crusher-door', buildingDoor(), point(-17, -8.44)),
      id: 'quarry:opening:plant-crusher-door',
    },
    part(
      'workshop-steps',
      buildingStoneSteps(1.3, 0.3, 0.75),
      point(-6, -11.94),
    ),
  ];
}
