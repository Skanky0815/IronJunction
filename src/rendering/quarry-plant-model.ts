import { screeningHall } from './works-halls';
import { GRAVEL, rockMesh } from './bulk-surface';
import { quarryPlantChimneys } from './quarry-plant-chimneys';
import { quarryBandPorts } from './quarry-band-ports';
import { buildingDoor } from './building-openings';
import { buildingStoneSteps } from './building-masonry';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { quarryCrusherParts, quarryWorkshopParts } from './quarry-buildings';
import { quarryConveyorParts } from './quarry-conveyors';
import { box, tube } from './platform-primitives';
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
    ...screeningHall(),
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
const HEAPS = [
  point(21, -7),
  point(15, -7),
  point(27, -7),
  point(-27, -11.5),
  point(5, -15.5),
  point(-1, -8.7),
  point(6, -9.6),
];
const HEAP_SCALES = [
  [],
  [0.7],
  [1, 0.9, 0.8],
  [1.08, 1.04, 1, 1.25, 1.2],
  [1.08, 1.08, 1.08, 1.3, 1.3, 1.4, 1.2],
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
  return rockMesh(GRAVEL, 4.8 * scale, 3.6 * scale, (u, v) => {
    const a = 2 * u - 1,
      b = 2 * v - 1;
    const x = a * Math.sqrt(1 - (b * b) / 2),
      y = b * Math.sqrt(1 - (a * a) / 2);
    const r = Math.hypot(x, y);
    const height = 1.26 * (1 - r) * (1 + 0.15 * x - 0.1 * y);
    const edge =
      1 + 0.045 * Math.sin(7 * x + 3 * y) + 0.03 * Math.cos(8 * y - 2 * x);
    return point(
      2.4 * x * scale * edge,
      1.8 * y * scale * edge,
      Math.max(0, height) * scale,
    );
  }).shapes;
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
