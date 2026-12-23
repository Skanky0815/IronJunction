import { point } from './modular/assembly';
import { lining, prussianLine } from './prussian-tank-lining';
import { t11Part } from './t11-spec';

export function tankBorder(side: number) {
  const profile = [
    [-1.62, 1.65],
    [0.07, 1.65],
    [0.16, 1.74],
    [0.16, 1.95],
    [0.23, 2.02],
    [1.79, 2.02],
    [1.88, 2.11],
    [1.88, 2.43],
    [1.79, 2.515],
    [1.02, 2.65],
    [-1.62, 2.65],
    [-1.72, 2.55],
    [-1.72, 1.75],
  ];
  return prussianLine(
    [...profile, profile[0]].map(([x, z]) => point(x - 0.48, side * 1.249, z)),
  );
}
export function t12Lining() {
  return [-1, 1].map((side) =>
    t11Part('lining:' + side, [
      ...lining(-3.28, -2.385, side * 1.28, 1.65, 2.65),
      ...lining(-5.165, -4.575, side * 1.3, 1.67, 2.6),
    ]),
  );
}
