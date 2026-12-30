import { T3_SAND_INLET } from '../shared/t3-geometry';
import { t3Lamp } from './t3-lamps';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3, t3Part } from './t3-spec';

export function t3Details() {
  return [
    ...[-1, 1].map((side) => t3Part(`pipes:${side}`, pipes(side))),
    ...[-1, 1].flatMap((end) =>
      [-1, 1].map((side) => t3Part(`lamp:${end}:${side}`, t3Lamp(end, side))),
    ),
    t3Part('smokebox-rivets', rivets()),
  ];
}
function pipes(side: number) {
  const y = side * 0.7;
  return [
    tube(point(-1.54, y, 1.74), point(0.3, y, 1.74), 0.032, T3.black),
    tube(point(0.3, y, 1.74), point(0.88, y, 1.91), 0.032, T3.black),
    tube(point(0.88, y, 1.91), point(1.88, y, 1.91), 0.032, T3.black),
    ...sandPipes(side),
    ...[-1.15, 0.3, 1.5].map((x) =>
      box(x - 0.06, y - 0.025, 1.65, 0.12, 0.05, 0.18, T3.black),
    ),
  ];
}
function rivets() {
  return [-1, 1].flatMap((side) =>
    Array.from({ length: 9 }, (_, i) =>
      tube(
        point(2.05 + i * 0.097, side * 0.634, 1.82),
        point(2.05 + i * 0.097, side * 0.65, 1.82),
        0.015,
        T3.steel,
      ),
    ),
  );
}

function sandPipes(side: number) {
  const x = T3_SAND_INLET.x;
  const outlet = point(x, side * 0.21, 2.805);
  const fork = point(x, side * 0.495, 2.59);
  return [
    tube(outlet, point(x, side * 0.26, 2.805), 0.044, T3.greenLight),
    tube(point(x, side * 0.26, 2.805), fork, 0.022, T3.black),
    ...[-1, 1].flatMap((d) => sandBranch(side, d, fork)),
  ];
}

function sandBranch(side: number, d: number, fork: ReturnType<typeof point>) {
  const axle = T3.axles[1];
  const gap = (axle + T3.axles[1 + d]) / 2;
  const bend = point(axle + d * 0.29, side * 0.601, 2.388);
  const top = point(gap, side * 0.69, 1.26);
  const clamp = point(gap, side * 0.69, 0.61);
  const ankle = point(axle + d * 0.603, side * 0.725, 0.245);
  const nozzle = point(axle + d * 0.37, side * 0.746, 0.078);
  return [
    tube(fork, bend, 0.018, T3.black),
    tube(bend, top, 0.018, T3.black),
    tube(top, clamp, 0.018, T3.red),
    tube(
      point(gap, side * 0.645, 0.61),
      point(gap, side * 0.727, 0.61),
      0.035,
      T3.darkRed,
    ),
    tube(clamp, ankle, 0.018, T3.red),
    tube(ankle, nozzle, 0.018, T3.red),
  ];
}
