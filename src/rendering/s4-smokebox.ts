import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { line } from './s3-frame';

const rim = 0x292724;
function shield(s: number) {
  const curve = [
    [0.719, 2.26],
    [0.794, 2.19],
    [0.89, 2.07],
    [1.04, 1.85],
    [1.2, 1.68],
    [1.245, 1.59],
  ];
  const at = (i: number, x: number) => point(x, s * curve[i][0], curve[i][1]);
  return curve
    .slice(1)
    .map((_, i) =>
      surface(
        [at(i, 5.15), at(i, 6.6), at(i + 1, 6.6), at(i + 1, 5.15)],
        c.green,
      ),
    );
}
function feedElbow(s: number) {
  const end = point(4.68, s * 0.761, 1.81);
  return [
    tube(end, point(4.68, s * 0.56, 1.81), 0.021, c.black),
    tube(point(4.68, s * 0.56, 1.81), point(4.68, s * 0.48, 1.81), 0.06, rim),
  ];
}
const pipeBlack = 0x28282a;
const lowerZ = 2.32;
const lowerRadius = 0.065;
const upperZ = 2.64;
const upperRadius = 0.014;
export const s4NumberMount = point(
  5.68,
  0.749,
  (lowerZ + lowerRadius + upperZ - upperRadius) / 2,
);
function smokePipes(s: number) {
  const lower = (x: number) => point(x, s * 0.779, lowerZ);
  const upper = (x: number) => point(x, s * 0.679, upperZ);
  const mount = s4NumberMount;
  return [
    ...shield(s),
    tube(lower(5.03), lower(6.925), lowerRadius, pipeBlack),
    tube(point(4.89, s * 0.747, 2.75), upper(5.04), upperRadius, pipeBlack),
    tube(upper(5.04), upper(6.94), upperRadius, pipeBlack),
    ...[5.06, 6.34, 6.91].flatMap((x) => [
      tube(point(x, s * 0.69, lowerZ), lower(x), 0.018, c.black),
      tube(point(x, s * 0.58, upperZ), upper(x), 0.018, c.black),
    ]),
    box(
      mount.x - 0.1,
      s * (mount.y - 0.05) - 0.046,
      mount.z - 0.036,
      0.2,
      0.092,
      0.072,
      c.black,
    ),
  ];
}
export function pump() {
  const x = 4.05,
    y = 0.935;
  const at = (z: number) => point(x, y, z);
  return g3Part('pump', [
    box(x - 0.175, 0.6, 1.59, 0.35, 0.48, 0.057, c.black),
    tube(at(1.64), at(2.42), 0.118, c.black),
    ...[1.66, 1.98, 2.07, 2.36].map((z) =>
      tube(at(z), at(z + 0.032), 0.142, rim),
    ),
    tube(at(2.4), at(2.52), 0.046, c.black),
    tube(at(2.52), point(3.96, 0.761, 2.51), 0.028, c.black),
    ...line(
      [
        [4.05, 2.31],
        [4.24, 2.31],
        [4.3, 2.17],
        [4.49, 2.17],
        [4.49, 2.3],
      ],
      y,
      c.black,
      0.03,
    ),
    tube(point(4.49, y, 2.3), point(4.49, 0.65, 2.3), 0.066, c.black),
  ]);
}
export function s4Fittings() {
  return [
    g3Part('superheater', [
      ...[-1, 1].flatMap(smokePipes),
      ...[-1, 1].flatMap(feedElbow),
    ]),
    pump(),
  ];
}
