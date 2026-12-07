import { box } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

const thickness = 0.035;
export function t11RunningBoards() {
  const sections = [
    [T11.frameRear, T11.cabFront, T11.tankBottomZ],
    [T11.cabFront, T11.tankLowerStepX, T11.tankFloorZ],
    [
      T11.tankLowerStepX,
      T11.smokeboxFootRearX - 0.025,
      T11.cylinderDeckZ + 0.065,
    ],
    [T11.smokeboxFootRearX, T11.smokeboxFootFrontX - 0.025, T11.deckZ + 0.065],
  ];
  return [
    ...sections.flatMap(([start, end, top], i) =>
      [-1, 1].map((s) =>
        t11Part(`running-board:${i}:${s}`, board(start, end, top, s)),
      ),
    ),
    ...[-1, 1].map((s) => t11Part(`running-board-risers:${s}`, risers(s))),
  ];
}
function board(start: number, end: number, top: number, side: number) {
  const y = side > 0 ? 0.67 : -1.255;
  return [
    box(start, y, top - thickness, end - start, 0.585, thickness, T11.red),
    box(
      start,
      side * 1.245 - 0.01,
      top - 0.04,
      end - start,
      0.02,
      0.04,
      T11.red,
    ),
  ];
}
function risers(side: number) {
  const y = side > 0 ? 0.67 : -1.255;
  return [
    [T11.tankLowerStepX, T11.tankFloorZ, T11.cylinderDeckZ + 0.065],
    [
      T11.smokeboxFootRearX - 0.045,
      T11.deckZ + 0.065,
      T11.cylinderDeckZ + 0.065,
    ],
  ].flatMap(([x, lo, hi]) => [
    box(
      x - 0.015,
      y,
      lo - thickness,
      0.03,
      0.585,
      hi - lo + thickness,
      T11.red,
    ),
    box(
      x - 0.018,
      side * 1.245 - 0.01,
      lo - 0.04,
      0.036,
      0.02,
      hi - lo + 0.04,
      T11.red,
    ),
  ]);
}
