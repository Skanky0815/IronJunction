import { t3CoalBox } from './t3-coal-box';
import { t3CabRoof as roof } from './t3-cab-roof';
import { t3CabEnds } from './t3-cab-ends';
import { t3CabArches } from './t3-cab-arches';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3, t3Part } from './t3-spec';

export function t3Cab() {
  return [
    ...[-1, 1].map((side) => t3Part(`cab-side:${side}`, cabSide(side))),
    ...t3CabEnds(),
    t3Part('cab-interior', [
      box(-3.36, -1.14, 1.39, 1.52, 2.28, 0.07, 0x4c4231),
      box(-2.03, -0.57, 1.43, 0.25, 1.14, 1.18, T3.black),
      box(-1.83, -0.39, 2.61, 0.02, 0.78, 0.66, 0x30372e),
      tube(point(-2.15, -0.24, 2.1), point(-2.15, -0.24, 2.7), 0.035, T3.brass),
    ]),
    t3Part('cab-roof', roof(-3.62, -1.61, 1.39, 3.44, 0.26)),
    t3Part('roof-vent-roof', roof(-2.889, -2.301, 0.39, 3.83, 0.05)),
    t3Part('roof-vent', [
      box(-2.862, -0.36, 3.64, 0.534, 0.72, 0.18, T3.black),
    ]),
    ...[-1, 1].map((side) => t3Part(`coal-box:${side}`, t3CoalBox(side))),
  ];
}
function cabSide(side: number) {
  const y = side * 1.235;
  return [
    box(-3.43, y - 0.035, 1.38, 1.63, 0.07, 0.9, T3.green),
    ...[
      [-3.43, 0.32],
      [-2.08, 0.28],
    ].map(([x, w]) => box(x, y - 0.035, 2.28, w, 0.07, 1.05, T3.green)),
    box(-3.43, y - 0.035, 3.23, 1.63, 0.07, 0.2, T3.green),
    box(-3.16, y - 0.065, 2.23, 1.12, 0.13, 0.055, T3.brass),
    ...t3CabArches(y),
    ...Array.from({ length: 9 }, (_, i) =>
      tube(
        point(-3.39, y, 1.51 + i * 0.2),
        point(-3.39, y + side * 0.025, 1.51 + i * 0.2),
        0.018,
        T3.greenLight,
      ),
    ),
  ];
}
