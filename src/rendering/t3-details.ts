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
    tube(point(-0.25, y, 2.74), point(-0.25, y, 1.36), 0.022, T3.brass),
    ...[T3.axles[2], T3.axles[1]].map((x) =>
      tube(
        point(x + 0.07, y, 1.43),
        point(x + 0.15, side * 0.74, 0.82),
        0.021,
        T3.black,
      ),
    ),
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
