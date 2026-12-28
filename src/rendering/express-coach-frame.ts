import { profileRibbon, profileEndFittings } from './profile-solids';
import { expressEndProgress } from './express-coach-roof-profile';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { EXPRESS as E, expressPart } from './express-coach-spec';
export function expressFrame(
  endSteps = true,
  singleTank = false,
  braced = true,
  braceEnd = 5.3,
) {
  return [
    floor(),
    expressPart(
      'frame',
      [-1, 1].flatMap((side) => [
        ...frameBeam(side),
        ...[-1, 1].flatMap((end) => steps(end, side)),
        ...(braced ? truss(side, braceEnd) : []),
      ]),
    ),
    gasTanks(singleTank),
    ...[-1, 1].map((end) =>
      expressPart(
        `buffer-beam:${end}`,
        profileEndFittings(end, E.entranceHalfWidth + 0.14, endSteps),
        point(end * E.frameEnd),
      ),
    ),
  ];
}
function steps(end: number, side: number) {
  return [
    ...[0, 1, 2].map((i) =>
      box(
        end * 8.79 - 0.55,
        side * (E.entranceHalfWidth + E.bottomStep.offset - i * 0.19) - 0.14,
        E.bottomStep.z + i * 0.25,
        1.1,
        0.28,
        E.bottomStep.thickness,
        E.black,
      ),
    ),
    ...[-0.42, 0.42].map((x) =>
      tube(
        point(
          end * 8.79 + x,
          side * (E.entranceHalfWidth + E.bottomStep.offset),
          0.58,
        ),
        point(end * 8.79 + x, side * (E.entranceHalfWidth + 0.02), 1.3),
        0.025,
        E.black,
      ),
    ),
  ];
}
function truss(side: number, end: number) {
  const y = side * 1.05;
  return [
    tube(point(-end, y, 1.08), point(-3.2, y, 0.44), 0.028, E.black),
    tube(point(-3.2, y, 0.44), point(3.2, y, 0.44), 0.028, E.black),
    tube(point(3.2, y, 0.44), point(end, y, 1.08), 0.028, E.black),
    ...[-3.2, 3.2].map((x) =>
      tube(point(x, y, 0.44), point(x, y, 1.2), 0.026, E.black),
    ),
  ];
}

function gasTanks(single: boolean) {
  return expressPart(
    'gas-tanks',
    (single ? [0] : [-0.5, 0.5]).map((y) =>
      tube(
        point(-3, y, 0.72),
        point(3, y, 0.72),
        single ? 0.32 : 0.23,
        E.black,
      ),
    ),
  );
}

function floor() {
  return expressPart(
    'floor',
    profileRibbon(
      stations(E.bodyEnd),
      (x) => -bodyHalf(x) + 0.05,
      (x) => bodyHalf(x) - 0.05,
      1.3,
      0.08,
      E.black,
    ),
  );
}
const bodyHalf = (x: number) =>
  E.halfWidth - (E.halfWidth - E.entranceHalfWidth) * expressEndProgress(x);
const stations = (end: number) => [
  -end,
  -8.48,
  -E.doorBayStart,
  E.doorBayStart,
  8.48,
  end,
];
function frameBeam(side: number) {
  return profileRibbon(
    stations(E.frameEnd),
    (x) => side * (bodyHalf(x) - 0.12) - 0.065,
    (x) => side * (bodyHalf(x) - 0.12) + 0.065,
    1.27,
    0.24,
    E.black,
  );
}
