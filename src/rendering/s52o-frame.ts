import { flatRod } from './flat-rod';
import { S52O } from '../shared/s3-geometry';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3 as c } from './g3-spec';
import { sidePrism } from './g3-shapes';
import { axleSupports } from './s3-oldenburg';

function sill(s: number) {
  const y = s * 1.33;
  const edge: [number, number][] = [
    [-2.08, 1.215],
    [-1.42, 1.215],
    [-1.31, 1.245],
    [-1.03, 1.55],
    [-0.32, 1.55],
  ];
  const base = edge.map(([x, z]): [number, number] => [x, z - 0.087]);
  const wall: [number, number][] = [
    [-2.04, 1.62],
    [-0.32, 1.62],
    ...edge.slice(1).reverse(),
    [-2.04, 1.215],
  ];
  return [
    ...sidePrism(wall, y - 0.024, y + 0.024, c.green),
    ...sidePrism([...edge, ...base.reverse()], y - 0.03, y + 0.03, c.red),
    box(-0.385, s * 1.12 - 0.21, 1.55, 0.065, 0.42, 0.56, c.green),
  ];
}
function airReservoir(s: number) {
  const y = s * 1.04;
  return [
    tube(p(-0.19, y, 1.765), p(0.39, y, 1.765), 0.139, c.red),
    ...[-0.11, 0.31].flatMap((x) => [
      tube(p(x - 0.023, y, 1.765), p(x + 0.023, y, 1.765), 0.152, c.darkRed),
      box(x - 0.023, y - 0.036, 1.9, 0.046, 0.072, 0.21, c.darkRed),
    ]),
  ];
}
function brake(s: number, x: number) {
  const y = s * 0.924;
  const top = p(x + 1.075, y, 1.36),
    shoe = p(x + 1.055, y, 0.99),
    bottom = p(x + 0.94, y, 0.38);
  return [
    tube(
      p(top.x, s * 0.53, top.z),
      p(top.x, s * 0.97, top.z),
      0.055,
      c.darkRed,
    ),
    flatRod(top, shoe, 0.035, c.darkRed),
    flatRod(shoe, bottom, 0.035, c.darkRed),
    box(x + 1.01, s * 0.814 - 0.074, 0.815, 0.086, 0.148, 0.35, c.darkRed),
    tube(p(shoe.x, s * 0.816, shoe.z), shoe, 0.055, c.red),
    tube(
      p(bottom.x, s * 0.88, bottom.z),
      p(bottom.x, s * 0.954, bottom.z),
      0.052,
      c.red,
    ),
  ];
}
export function gerdaUnderframe(s: number, drivers: number[]) {
  const y = s * 0.924;
  return [
    ...sill(s),
    box(-0.32, s * 1.13 - 0.215, 2.026, 5.15, 0.43, 0.065, c.darkRed),
    box(3.88, s * 1.155 - 0.064, 1.49, 0.085, 0.128, 0.55, c.darkRed),
    ...airReservoir(s),
    ...axleSupports(s, S52O.leading),
    ...drivers.flatMap((x) => brake(s, x)),
    flatRod(
      p(drivers[0] + 0.94, y, 0.38),
      p(drivers[1] + 0.94, y, 0.38),
      0.026,
      c.darkRed,
    ),
  ];
}
