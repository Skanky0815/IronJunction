import { flatRod } from './flat-rod';
import { point as p, type Vec3 } from './modular/assembly';
import { tube, box } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { pump } from './s4-smokebox';

const steel = c.gearSteel;
const valves = [5.28, 5.49, 5.72, 5.93];
function valveChest(s: number) {
  const y = s * 1.155;
  return [
    box(5.15, y - 0.25, 1.52, 0.9, 0.5, 0.15, c.green),
    ...valves.flatMap((x) => [
      tube(p(x, y, 1.66), p(x, y, 1.79), 0.092, c.green),
      tube(p(x, y, 1.79), p(x, y, 1.81), 0.099, c.black),
    ]),
    tube(p(6.14, y, 0.99), p(6.83, y, 0.99), 0.039, steel),
    tube(p(6.8, y, 0.99), p(6.85, y, 0.99), 0.056, c.black),
    box(5.27, y - 0.22, 0.425, 0.68, 0.44, 0.15, c.darkRed),
    ...[5.32, 5.89].map((x) =>
      box(x, y - 0.04, 0.55, 0.048, 0.08, 0.18, c.black),
    ),
  ];
}
function steamPipes(s: number) {
  const y = s * 0.815;
  return [
    tube(p(-0.31, y, 2.96), p(6.43, y, 2.96), 0.021, c.black),
    ...[0.15, 1.39, 2.64, 3.98, 5.18, 6.36].map((x) =>
      tube(p(x, s * 0.53, 2.89), p(x, y, 2.96), 0.019, c.black),
    ),
    tube(p(-0.31, y, 2.49), p(1.42, y, 2.49), 0.02, c.greenLight),
    tube(p(1.42, y, 2.49), p(1.73, y, 2.65), 0.02, c.greenLight),
    tube(p(1.73, y, 2.65), p(5.59, y, 2.65), 0.02, c.greenLight),
    tube(p(5.6, s * 0.7, 2.54), p(5.6, s * 1.09, 1.7), 0.106, c.black),
    tube(p(5.2, y, 2.98), p(5.95, y, 2.98), 0.099, c.black),
    tube(p(5.64, y, 2.94), p(5.64, y, 2.34), 0.038, c.black),
    tube(p(6.32, s * 0.74, 2.33), p(6.32, s * 0.74, 3.16), 0.028, c.black),
  ];
}
function fittings(s: number) {
  const y = s * 1.155;
  return g3Part('pipes:' + s, [
    ...valveChest(s),
    ...steamPipes(s),
    tube(p(3.47, s * 1.265, 1.88), p(3.47, s * 1.265, 2.09), 0.043, c.darkRed),
    ...[0.59, 3.47, 4.79].flatMap((x) => [
      tube(p(x, s * 0.55, 1.39), p(x, s * 1.16, 2.052), 0.054, c.darkRed),
      box(x - 0.06, s * 1.12 - 0.17, 2.025, 0.12, 0.34, 0.084, c.darkRed),
    ]),
    box(5.21, y - 0.18, 1.76, 0.78, 0.36, 0.094, c.green),
    ...[5.29, 5.92].map((x) =>
      tube(p(x, y, 1.85), p(x, y, 1.9), 0.038, c.brass),
    ),
    box(5.23, y - 0.235, 0.393, 0.76, 0.47, 0.042, c.red),
    ...[5.28, 5.92].map((x) =>
      tube(
        p(x, y + s * 0.21, 0.42),
        p(x, y + s * 0.21, 0.76),
        0.023,
        c.darkRed,
      ),
    ),
    tube(p(6.32, s * 0.74, 2.29), p(6.32, s * 1.28, 2.29), 0.054, c.black),
    tube(p(6.32, s * 0.74, 2.29), p(6.03, s * 0.5, 1.58), 0.065, c.black),
  ]);
}
export function gerdaFittings() {
  return [fittings(1), fittings(-1), { ...pump(), origin: p(0.13, 0, 0.47) }];
}
type Gear = { pin: Vec3; lever: Vec3; shoe: Vec3; link: Vec3 };
export function lentzGear({ pin, lever, shoe, link }: Gear) {
  const y = lever.y,
    shift = link.x - 3.47;
  const pivot = p(3.47, y, 1.89),
    upper = p(3.47 - shift * 0.6, y, 1.72);
  const bottom = p(shoe.x, y, 0.75),
    foot = p(4.83 + (shoe.x - 4.38) * 0.45, y, 0.75);
  const cam = p(4.83 + 0.12 * shift + 0.035 * (shoe.x - 4.38), y, 1.59);
  return [
    flatRod({ ...pin, y }, lever, 0.05, steel),
    flatRod(lever, link, 0.036, steel),
    flatRod(link, upper, 0.041, steel),
    flatRod(upper, pivot, 0.044, steel),
    flatRod(upper, cam, 0.031, steel),
    flatRod(shoe, bottom, 0.032, steel),
    flatRod(bottom, foot, 0.03, steel),
    flatRod(foot, cam, 0.038, steel),
    tube(cam, p(cam.x + 1.24, y, cam.z), 0.035, steel),
    ...valves.map((x, i) => {
      const lift = 0.052 * Math.max(0, ((i < 2 ? 1 : -1) * shift) / 0.09);
      return tube(p(x, y, 1.62), p(x, y, 1.73 + lift), 0.024, steel);
    }),
  ];
}
