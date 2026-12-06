import { profileRibbon, profileEndFittings } from './profile-solids';
import { pw4BodyHalf } from './pw4-roof-profile';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { expressBogies } from './express-coach-bogies';
import { PW4 as P, pw4Part } from './pw4-spec';
export function pw4Frame() {
  return [
    pw4Part('frame', [-1, 1].flatMap(frameSide)),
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
    ...bogies(),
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
function bogies() {
  return expressBogies('c4u').map((p) => ({
    ...p,
    id: p.id.replace('express:', 'pw4:'),
    parent: p.parent?.replace('express', 'pw4'),
    origin: p.drive?.startsWith('bogie:')
      ? point(Math.sign(p.origin.x) * P.bogie)
      : p.origin,
  }));
}

function frameSide(s: number) {
  return [
    ...profileRibbon(
      [
        -P.frameEnd,
        -P.taperEnd,
        -P.taperStart,
        P.taperStart,
        P.taperEnd,
        P.frameEnd,
      ],
      (x) => s * (pw4BodyHalf(x) - 0.12) - 0.065,
      (x) => s * (pw4BodyHalf(x) - 0.12) + 0.065,
      1.27,
      0.24,
      P.black,
    ),
    ...truss(s),
    box(
      -P.taperStart,
      s * 1.52 - 0.09,
      0.93,
      P.taperStart * 2,
      0.18,
      0.055,
      P.black,
    ),
  ];
}
