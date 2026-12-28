import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { PW4 as P, pw4Part, pw4Doors } from './pw4-spec';
export function pw4SlidingDoors(
  open = 0,
  sideChoice = 0,
  centers = pw4Doors,
  crossbar = true,
) {
  return [-1, 1].flatMap((side) =>
    centers.map((x, i) => ({
      ...pw4Part(
        `sliding-door:${side}:${i}`,
        doorPanel(side, crossbar),
        point(
          x +
            (sideChoice === 0 || sideChoice === side ? open * P.doorTravel : 0),
        ),
      ),
      anchors: { hinge: point() },
    })),
  );
}
function doorPanel(side: number, crossbar: boolean) {
  const y = side * 1.52;
  return [
    box(
      -0.84,
      y - 0.045,
      P.floor - 0.02,
      1.68,
      0.09,
      1.92,
      P.paint,
      'coachPaint',
    ),
    ...[-0.77, 0.73].map((x) =>
      box(x, y + side * 0.055 - 0.018, 1.34, 0.04, 0.036, 1.82, P.trim),
    ),
    ...[1.36, 3.12].map((z) =>
      box(-0.77, y + side * 0.055 - 0.018, z, 1.54, 0.036, 0.04, P.trim),
    ),
    ...doorFittings(side, crossbar),
  ];
}
function doorFittings(side: number, crossbar: boolean) {
  const y = side * 1.52;
  return [
    tube(
      point(-0.58, y + side * 0.13, 1.65),
      point(-0.58, y + side * 0.13, 2.02),
      0.025,
      P.black,
    ),
    box(-0.67, y + side * 0.09 - 0.015, 1.72, 0.08, 0.03, 0.22, P.black),
    crossbar
      ? tube(
          point(-0.7, y + side * 0.075, 2.14),
          point(0.7, y + side * 0.075, 2.14),
          0.018,
          P.black,
        )
      : box(-0.785, y + side * 0.095 - 0.03, 2.13, 0.25, 0.06, 0.055, P.black),
  ];
}
