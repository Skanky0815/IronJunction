import { line } from './s3-frame';
import { panelFrame } from './prussian-panel';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { P42 } from '../shared/s3-geometry';

const back = P42.rear + 0.38,
  front = -2.65,
  top = 2.64;
const span = (front - back) / 3;
export const passengerEmblemX = back + span * 1.5;
function panel(x: number, s: number) {
  const left = x + 0.033,
    right = x + span - 0.033;
  return panelFrame(left, right, s * 1.374, 1.27, 2.46);
}
function bunker(s: number) {
  const sections = [
    [-7.02, top],
    [-6.06, 2.81],
    [P42.coal.x, P42.coal.z],
    [-4.18, 2.9],
    [-3.4, 2.79],
    [front, top],
  ];
  const at = (i: number, edge: boolean) =>
    point(sections[i][0], edge ? s * 1.28 : 0, edge ? top : sections[i][1]);
  return sections
    .slice(1)
    .map((_, i) =>
      surface(
        [at(i, false), at(i + 1, false), at(i + 1, true), at(i, true)],
        c.black,
        'coal',
      ),
    );
}
function tenderSide(s: number) {
  const y = s * 1.344;
  return [
    ...[0, 1, 2].flatMap((i) => panel(back + span * i, s)),
    ...bunker(s),
    tube(point(back, y, top), point(front, y, top), 0.023, c.greenLight),
    box(front, y - 0.033, 1.21, 0.42, 0.066, 1.18, c.green),
    box(back + 0.04, y - 0.045, 1.095, front - back - 0.04, 0.09, 0.115, c.red),
    box(-5.84, y - 0.09, 0.87, 0.87, 0.18, 0.23, c.red),
    tube(point(back, y, 0.856), point(front, y, 0.856), 0.027, c.red),
    ...[back + 0.25, -6.07, -4.76, -3.02].map((x) =>
      box(x, y - 0.035, 0.83, 0.055, 0.07, 0.28, c.darkRed),
    ),
  ];
}
export function passengerTender() {
  return g3Part(
    'tender-body',
    [
      box(back, -1.367, 1.21, front - back, 2.734, top - 1.21, c.green),
      ...[-1, 1].flatMap(tenderSide),
    ],
    'tender',
  );
}
function mecklenburgPanel(x: number, s: number) {
  const left = x + 0.033,
    right = x + span - 0.033;
  const path = [
    [left, 1.27],
    [right, 1.27],
    [right, 2.46],
    [left, 2.46],
    [left, 1.27],
  ];
  return [
    ...line(path, s * 1.368, c.black, 0.026),
    ...line(path, s * 1.39, c.lining, 0.009),
  ];
}
export function mecklenburgTenderLining() {
  return [-1, 1].flatMap((s) =>
    [0, 1, 2].flatMap((i) => mecklenburgPanel(back + span * i, s)),
  );
}
