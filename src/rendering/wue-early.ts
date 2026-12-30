import { earlyCars, type EarlyKey } from '../shared/wue-early';
import { box } from './platform-primitives';
import { outline } from './bay-express-lining';

const olive = 0x505634;
const brown = 0x803e2c;
export const earlyPaint = {
  wueA: olive,
  wueB: 0xd9b447,
  wueBOlive: olive,
  wueC: brown,
  wueCIV: brown,
};
const oak = 0x68422c;
const split = 0.74;

export function earlyTrim(key: EarlyKey, s: number) {
  const { centers, half, family } = earlyCars[key];
  const y = s * 1.576;
  const border =
    key === 'wueA'
      ? outline(y, split, half - 0.11, 1.22, 3.075, 0.065).map((shape) => ({
          ...shape,
          color: 0xf0c640,
        }))
      : [];
  return [
    ...border,
    ...centers.map((x) =>
      box(
        x - (family === 'C' ? 0.28 : 0.32),
        s * 1.546 - 0.012,
        2.618,
        family === 'C' ? 0.56 : 0.64,
        0.024,
        0.033,
        oak,
      ),
    ),
    ...[centers[0], centers[centers.length - 1]].map((x) =>
      box(x - 0.235, s * 1.57 - 0.012, 1.475, 0.47, 0.024, 0.35, 0x211f19),
    ),
    ...pillars(centers, s),
  ];
}
function pillars(centers: number[], s: number) {
  return centers
    .slice(1)
    .map((x, i) =>
      box(
        (x + centers[i]) / 2 - 0.024,
        s * 1.553 - 0.015,
        1.19,
        0.048,
        0.03,
        1.9,
        oak,
      ),
    );
}
export function divider(key: EarlyKey) {
  if (key !== 'wueA') return [];
  return [
    ...[-1.465, 0.353].map((y) =>
      box(split - 0.035, y, 1.212, 0.07, 1.112, 1.88, oak, 'timber'),
    ),
    box(split - 0.035, -0.353, 2.94, 0.07, 0.706, 0.152, oak),
  ];
}
export function earlyRows(key: EarlyKey, side: number) {
  const rows = (
    from: number,
    to: number,
    count: number,
    n: number,
    soft: boolean,
  ) =>
    Array.from({ length: count }, (_, i) => ({
      x: from + ((to - from) * i) / (count - 1),
      n,
      depth: n === 1 ? 0.86 : 1.115,
      soft,
      direction: i % 2 ? 1 : -1,
    }));
  if (key === 'wueA')
    return [
      ...rows(-5.4, 0.29, 8, 2, true),
      ...rows(1.25, 5.35, 4, side < 0 ? 1 : 2, true),
    ];
  const car = earlyCars[key];
  return rows(-5.42, 5.42, car.seats / 4, 2, car.family === 'B');
}
