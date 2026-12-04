import { T3_SMOKE_OUTLET } from './t3-smoke-model';
import { point } from './modular/assembly';
import { T3 } from './t3-spec';
import { t3CoalPosition } from './t3-coal-box';
import { t3LampPosition, t3LightPosition } from './t3-lamps';

export function t3AttachmentAnchors() {
  return {
    'hatch:coal:left': point(-1.83, -1.23, 2.32),
    'hatch:coal:right': point(-1.83, 1.23, 2.32),
    'hatch:water:left': point(0.37, -1.09, 1.6),
    'hatch:water:right': point(0.37, 1.09, 1.6),
    'water:left': point(0.37, -0.92, 1.6),
    'water:right': point(0.37, 0.92, 1.6),
    'smoke:chimney': T3_SMOKE_OUTLET,
    'coal:left': t3CoalPosition(-1),
    'coal:right': t3CoalPosition(1),
    ...endAnchors(),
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
function endAnchors() {
  return Object.fromEntries(
    [-1, 1].flatMap((end) => {
      const x = end > 0 ? T3.frameFront : T3.frameRear;
      return [
        [`coupling:${end}`, point(x + end * 0.45, 0, 1.04)],
        [`couplingTrigger:${end}`, point(x + end * 0.65, 0, 1.04)],
        [`crew:${end}`, point(-2.69, end * 1.15, 0.89)],
        ...[-1, 1].flatMap((side) => [
          [`buffer:${end}:${side}`, point(x + end * 0.65, side * 0.875, 1.04)],
          [`lamp:${end}:${side}`, t3LampPosition(end, side)],
          [`light:${end}:${side}`, t3LightPosition(end, side)],
        ]),
      ];
    }),
  );
}
