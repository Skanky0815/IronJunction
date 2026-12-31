import { T3_SAND_INLET, T3_WATER_INLET } from '../shared/t3-geometry';
import { T3_CHIMNEY_OUTLET } from '../shared/t3-geometry';
import { point } from './modular/assembly';
import { T3, T3_CAB as CAB } from './t3-spec';
import { t3CoalPosition } from './t3-coal-box';
import { t3LampPosition, t3LightPosition } from './t3-lamps';

export function t3AttachmentAnchors(inset = 0) {
  return {
    'hatch:coal:left': point(-1.83, -1.23, 2.32),
    'hatch:coal:right': point(-1.83, 1.23, 2.32),
    'hatch:water:left': point(0.37, -1.09, 1.6),
    'hatch:water:right': point(0.37, 1.09, 1.6),
    'water:left': point(T3_WATER_INLET.x, -T3_WATER_INLET.y, T3_WATER_INLET.z),
    'water:right': point(T3_WATER_INLET.x, T3_WATER_INLET.y, T3_WATER_INLET.z),
    'sand:fill': { ...T3_SAND_INLET },
    'smoke:chimney': T3_CHIMNEY_OUTLET,
    'coal:left': t3CoalPosition(-1),
    'coal:right': t3CoalPosition(1),
    ...cabPersonnelAnchors(),
    ...endAnchors(inset),
    ...Object.fromEntries(
      T3.axles.flatMap((x, i) =>
        [-1, 1].map((side) => [
          `wheel:${i}:${side}`,
          point(x, side * 0.7175, 0),
        ]),
      ),
    ),
  };
}
function endAnchors(inset: number) {
  return Object.fromEntries(
    [-1, 1].flatMap((end) => {
      const x = end > 0 ? T3.frameFront : T3.frameRear;
      return [
        [`coupling:${end}`, point(x + end * (0.45 - inset), 0, 1.04)],
        [`couplingTrigger:${end}`, point(x + end * (0.65 - inset), 0, 1.04)],
        [
          `crew:${end}`,
          point((CAB.doorRear + CAB.doorFront) / 2, end * CAB.stepY, 0.89),
        ],
        ...[-1, 1].flatMap((side) => [
          [
            `buffer:${end}:${side}`,
            point(x + end * (0.65 - inset), side * 0.875, 1.04),
          ],
          [`lamp:${end}:${side}`, t3LampPosition(end, side)],
          [`light:${end}:${side}`, t3LightPosition(end, side)],
        ]),
      ];
    }),
  );
}

function cabPersonnelAnchors() {
  return {
    'crew:driver': point(
      (CAB.doorRear + CAB.doorFront) / 2 - 0.23,
      0.95,
      CAB.floorZ,
    ),
    'crew:driver-rest': point(
      (CAB.doorRear + CAB.doorFront) / 2 + 0.22,
      1.31,
      2.3,
    ),
    'crew:fireman': point(CAB.front - 1.72, -0.8, CAB.floorZ),
  };
}
