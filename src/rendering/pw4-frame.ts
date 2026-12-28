import { profileRibbon, profileEndFittings } from './profile-solids';
import { pw4BodyHalf } from './pw4-roof-profile';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { expressBogies } from './express-coach-bogies';
import { PW4 as P, pw4Part } from './pw4-spec';
export function pw4Frame(
  postal = false,
  pivot = P.bogie,
  half = pw4BodyHalf,
  taper = P.taperStart,
) {
  return [
    pw4Part(
      'frame',
      [-1, 1].flatMap((side) => frameSide(side, postal, half, taper)),
    ),
    pw4Part(
      'gas-tanks',
      [-0.5, 0.5].map((y) =>
        tube(point(-2.8, y, 0.72), point(2.8, y, 0.72), 0.23, P.black),
      ),
    ),
    ...[-1, 1].map((e) =>
      pw4Part(
        'buffer-beam:' + e,
        profileEndFittings(e, P.endHalfWidth + 0.14),
        point(e * P.frameEnd),
      ),
    ),
    ...bogies(pivot),
  ];
}
function truss(side: number) {
  const y = side * 1.04;
  return [
    tube(point(-5.1, y, 1.08), point(-3.1, y, 0.44), 0.028, P.black),
    tube(point(-3.1, y, 0.44), point(3.1, y, 0.44), 0.028, P.black),
    tube(point(3.1, y, 0.44), point(5.1, y, 1.08), 0.028, P.black),
    ...[-3.1, 3.1].map((x) =>
      tube(point(x, y, 0.44), point(x, y, 1.2), 0.025, P.black),
    ),
  ];
}
function bogies(pivot: number) {
  return expressBogies('c4u').map((p) => ({
    ...p,
    id: p.id.replace('express:', 'pw4:'),
    parent: p.parent?.replace('express', 'pw4'),
    origin: p.drive?.startsWith('bogie:')
      ? point(Math.sign(p.origin.x) * pivot)
      : p.origin,
  }));
}

function frameSide(
  s: number,
  postal: boolean,
  half: typeof pw4BodyHalf,
  taper: number,
) {
  const inset = postal ? 0.065 : 0.12;
  return [
    ...profileRibbon(
      [-P.frameEnd, -P.taperEnd, -taper, taper, P.taperEnd, P.frameEnd],
      (x) => s * (half(x) - inset) - 0.065,
      (x) => s * (half(x) - inset) + 0.065,
      postal ? P.floor : 1.27,
      postal ? 0.28 : 0.24,
      postal ? 0x232528 : P.black,
    ),
    ...truss(s),
    ...(postal ? [] : [runningBoard(s)]),
  ];
}
function runningBoard(s: number) {
  return box(
    -P.taperStart,
    s * 1.52 - 0.09,
    0.93,
    P.taperStart * 2,
    0.18,
    0.055,
    P.black,
  );
}
