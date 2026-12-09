import { glazed, sideWallWithOpening } from './wagon-glass';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { relativePostShape } from './pwpost-doors';
import { PWPOST as P, pwpostPart } from './pwpost-spec';
export function postCabDoor(side: number, open: number) {
  const hinge = point(-4.62, side * 0.64, P.cabFloor);
  return {
    ...pwpostPart(
      `cab-door:${side}`,
      shapes(side).map((s) => relativePostShape(s, hinge)),
      hinge,
    ),
    drive: `postCabDoor:${side}`,
    yaw: (-side * Math.max(0, Math.min(1, open)) * Math.PI) / 2,
    anchors: {
      hinge: point(),
      threshold: point(-0.28, 0, 0),
      handle: point(-0.07, side * 0.05, 0.8),
    },
  };
}
function shapes(side: number) {
  const y = side * 0.64;
  return [
    box(-5.19, y - 0.025, P.cabFloor, 0.57, 0.05, 1.02, P.paint, 'coachPaint'),
    box(-5.19, y - 0.025, 3.8, 0.57, 0.05, 0.04, P.paint, 'coachPaint'),
    ...[-5.19, -4.66].map((x) =>
      box(x, y - 0.025, 3.14, 0.04, 0.05, 0.66, P.paint, 'coachPaint'),
    ),
    ...doorWindow(y),
    ...[-5.19, -4.62].map((x) =>
      tube(
        point(x, side * 0.66, P.cabFloor),
        point(x, side * 0.66, 3.83),
        0.018,
        P.dark,
      ),
    ),
    tube(
      point(-4.69, side * 0.69, 2.85),
      point(-4.69, side * 0.69, 3.01),
      0.014,
      P.black,
    ),
  ];
}

function doorWindow(y: number) {
  return [
    ...sideWallWithOpening(
      {
        at: y - 0.015,
        depth: 0.03,
        from: -5.15,
        to: -4.66,
        bottom: 3.14,
        top: 3.8,
        color: P.brass,
      },
      { from: -5.12, to: -4.69, bottom: 3.17, top: 3.77 },
    ),
    glazed(box(-5.12, y - 0.006, 3.17, 0.43, 0.012, 0.6, 0x829490)),
  ];
}
