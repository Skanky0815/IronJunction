import { T11_COAL_INLET, T11_SAND_INLET } from '../shared/t11-geometry';
import { t11BunkerRear } from './t11-bunker-profile';
import { t11WaterAnchors } from './t11-water-lid';
import { point } from './modular/assembly';
import { T11 } from './t11-spec';
import { t11LampPosition } from './t11-lamps';

export function t11Anchors(axles = [...T11.axles, T11.leadingAxle]) {
  return {
    ...t11WaterAnchors(),
    'sand:fill': { ...T11_SAND_INLET },
    'coal:fill': { ...T11_COAL_INLET },
    'hatch:coal': point(T11.cabRear, 0, T11.bunkerTopZ),
    'smoke:chimney': point(4, 0, 4.2 + T11.boilerLift),
    ...cabPersonnelAnchors(),
    ...endAnchors(),
    ...wheelAnchors(axles),
    ...Object.fromEntries(
      [-1, 1].map((s) => [
        `crew:${s}`,
        point((T11.doorRear + T11.doorFront) / 2, s * T11.stepY, 1.385),
      ]),
    ),
    'crew:bunker-rear': point(
      t11BunkerRear(T11.bunkerTopZ - 0.24) - 0.1,
      0,
      T11.bunkerTopZ - 0.195,
    ),
    'door:hinge:left': point(T11.doorRear, -1.235, T11.cabFloorZ),
    'door:hinge:right': point(T11.doorRear, 1.235, T11.cabFloorZ),
    'motion:drive-axle': point(T11.axles[1], 0, 0.75),
  };
}
function endAnchors() {
  return Object.fromEntries(
    [-1, 1].flatMap((end) => {
      const x = end > 0 ? T11.frameFront : T11.frameRear;
      return [
        [`coupling:${end}`, point(x + end * 0.45, 0, 1.04)],
        [`couplingTrigger:${end}`, point(x + end * 0.65, 0, 1.04)],
        ...[-1, 1].flatMap((s) => {
          const p = t11LampPosition(end, s);
          return [
            [`buffer:${end}:${s}`, point(x + end * 0.65, s * 0.875, 1.04)],
            [`lamp:${end}:${s}`, p],
            [`light:${end}:${s}`, point(p.x + end * 0.11, p.y, p.z)],
          ];
        }),
      ];
    }),
  );
}

function wheelAnchors(axles: number[]) {
  return Object.fromEntries(
    axles.flatMap((x, i) =>
      [-1, 1].map((s) => [`wheel:${i}:${s}`, point(x, s * 0.7175, 0)]),
    ),
  );
}

function cabPersonnelAnchors() {
  return {
    'crew:driver': point(
      (T11.doorRear + T11.doorFront) / 2 - 0.23,
      0.95,
      T11.cabFloorZ,
    ),
    'crew:driver-rest': point(
      (T11.doorRear + T11.doorFront) / 2 + 0.22,
      1.31,
      2.7,
    ),
    'crew:fireman': point(T11.cabFront - 1.75, -0.8, T11.cabFloorZ),
  };
}
