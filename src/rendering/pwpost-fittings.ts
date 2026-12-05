import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { PWPOST as P, pwpostPart } from './pwpost-spec';
export function postTailAnchor(end: number, side: number) {
  return end < 0
    ? point(P.cabEnd - 0.08, side * 1.15, 3.19)
    : point(P.end + 0.08, side * 1.15, 3.19);
}
export function pwpostFittings() {
  return [
    pwpostPart(
      'tail-holders',
      [-1, 1].flatMap((end) =>
        [-1, 1].flatMap((side) => tailHolder(end, side)),
      ),
    ),
    pwpostPart('rear-access', [
      box(P.end + 0.015, -0.65, 2.04, 0.16, 1.3, 0.07, P.black),
      ...[-1, 1].flatMap((side) => [
        box(P.end + 0.025, side * 0.86 - 0.18, 1.48, 0.2, 0.36, 0.06, P.black),
        tube(
          point(P.end + 0.11, side * 1.12, 3.05),
          point(P.end + 0.11, side * 0.75, 2.37),
          0.02,
          P.black,
        ),
        tube(
          point(P.end + 0.1, side * 0.75, 1.49),
          point(P.end + 0.1, side * 0.75, 2.06),
          0.02,
          P.black,
        ),
      ]),
    ]),
  ];
}

function tailHolder(end: number, side: number) {
  const p = postTailAnchor(end, side);
  const wall = end < 0 ? P.cabEnd : P.end;
  return [
    box(p.x - 0.035, p.y - 0.04, p.z - 0.07, 0.07, 0.08, 0.07, P.black),
    tube(
      point(wall, p.y, p.z - 0.04),
      point(p.x, p.y, p.z - 0.04),
      0.019,
      P.black,
    ),
  ];
}
