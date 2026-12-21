import { point, type Part } from './modular/assembly';
import { tube, box } from './platform-primitives';
import { signalBoxRoofLayout, type SignalBoxLayout } from './signal-box-layout';

export const insulators = [-0.65, -0.25, 0.25, 0.65];
const iron = 0x423e37;
const porcelain = 0xe8e4d8;
const arms = [0.87, 1.32];
export const rackPins = arms.flatMap((z) =>
  insulators.map((y) => point(0, y, z + 0.14)),
);

function crossarms(): Part['shapes'] {
  return [
    ...arms.map((z) => tube(point(0, -0.83, z), point(0, 0.83, z), 0.05, iron)),
    ...rackPins.flatMap(({ y, z }) => [
      tube(point(0, y, z - 0.1), point(0, y, z + 0.02), 0.045, porcelain),
      tube(point(0, y, z - 0.07), point(0, y, z - 0.035), 0.067, porcelain),
    ]),
  ];
}

export function roofRack(layout: SignalBoxLayout, side: 1 | -1): Part {
  const roof = signalBoxRoofLayout(layout);
  const x = side * (roof.halfLength - roof.hipRun - 0.8);
  return {
    id: 'signal-box:telegraph',
    origin: point(x, 0, roof.eave + roof.rise),
    yaw: side === 1 ? 0 : Math.PI,
    shapes: [
      box(-0.25, -0.1, 0.055, 0.5, 0.2, 0.085, iron),
      tube(point(0, 0, 0.11), point(0, 0, 1.42), 0.066, iron),
      ...[-1, 1].flatMap((s) => [
        tube(point(0, 0, 0.35), point(0, 0.58 * s, 0.87), 0.027, iron),
        tube(point(0, 0, 0.76), point(0.55 * s, 0, 0.075), 0.032, iron),
      ]),
      ...crossarms(),
    ],
  };
}
