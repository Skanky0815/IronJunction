import { box } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

const thickness = 0.035;
export function t11RunningBoards(
  flat = false,
  front = T11.smokeboxFootFrontX,
  berlin = false,
) {
  if (berlin) return berlinBoards(front);
  if (flat)
    return [-1, 1].map((s) =>
      t11Part(
        'running-board:0:' + s,
        board(T11.frameRear, front, T11.cabFloorZ, s),
      ),
    );
  return raisedBoards();
}
function raisedBoards() {
  const step = T11.tankLowerStepX;
  const sections = [
    [T11.frameRear, T11.cabFront, T11.tankBottomZ],
    [T11.cabFront, step, T11.tankFloorZ],
    [step, T11.smokeboxFootRearX - 0.025, T11.cylinderDeckZ + 0.065],
    [T11.smokeboxFootRearX, T11.smokeboxFootFrontX - 0.025, T11.deckZ + 0.065],
  ];
  return [
    ...sections.flatMap(([start, end, top], i) =>
      [-1, 1].map((s) =>
        t11Part(`running-board:${i}:${s}`, board(start, end, top, s)),
      ),
    ),
    ...[-1, 1].map((s) =>
      t11Part(`running-board-risers:${s}`, risers(s, step)),
    ),
  ];
}
export function board(start: number, end: number, top: number, side: number) {
  const y = side > 0 ? 0.67 : -1.255;
  return [
    box(
      start,
      y,
      top - thickness,
      end - start,
      0.585,
      thickness - 0.009,
      T11.red,
    ),
    box(start, y, top - 0.009, end - start, 0.585, 0.009, T11.black),
    box(
      start,
      side * 1.245 - 0.01,
      top - 0.04,
      end - start,
      0.02,
      0.031,
      T11.red,
    ),
  ];
}
function risers(side: number, step: number) {
  const y = side > 0 ? 0.67 : -1.255;
  return [
    [step, T11.tankFloorZ, T11.cylinderDeckZ + 0.065],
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

function berlinBoards(front: number) {
  return [-1, 1].map((s) =>
    t11Part('running-board:0:' + s, [
      ...board(T11.frameRear, -1.64, 1.4, s),
      ...board(-1.64, 1.64, 1.4, s).map((q) =>
        q.size.y < 0.1
          ? q
          : {
              ...q,
              from: { ...q.from, y: s > 0 ? 1 : -1.255 },
              size: { ...q.size, y: 0.255 },
            },
      ),
      ...board(1.64, front, 1.4, s),
    ]),
  );
}
