import { brakeCabInterior } from './brake-cab-interior';
import { diningCars } from '../shared/dining-coaches';
import { type CiwlStudy } from '../shared/ciwl-studies';
import {
  expressPart,
  expressWindows,
  expressSmallWindows,
} from './express-coach-spec';
import { expressWallPanels, wallSpans } from './express-coach-wall-panels';
import { expressEntrances } from './express-coach-entrances';
import { sleeperInterior } from './express-sleeper';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { diningEmblem } from './dining-signs';
import { windowBay } from './dining-window';
import { diningRoof } from './dining-roof';
const sides = [-1, 1];
const oak = 0x613720,
  brass = 0xc49953;
export const doorBays = sides.map((d) => ({ x: d * 3.86, width: 2.22 }));
function cargoDoors(x: number, s: number, d: number) {
  const y = s * 1.551;
  return [
    ...doorLeaf(x, s, d),
    ...[1.09 * d, 0.02 * d].map((d) =>
      box(x + d - 0.02, y + s * 0.05 - 0.012, 1.38, 0.04, 0.024, 1.77, oak),
    ),
    ...[1.4, 2.1, 3.105].map((z) =>
      box(
        x + Math.min(0, d) * 1.11,
        y + s * 0.052 - 0.013,
        z,
        1.11,
        0.026,
        0.042,
        oak,
      ),
    ),
  ];
}
function doorLeaf(mid: number, s: number, d: number) {
  const x = mid + d * 0.555,
    y = s * 1.551;
  const wood = (a: number, z: number, w: number, h: number) =>
    box(x + a, y - 0.045, z, w, 0.09, h, diningCars.wr4u.color, 'wagonTeak');
  return [
    wood(-0.555, 1.37, 1.11, 0.98),
    wood(-0.555, 2.95, 1.11, 0.2),
    wood(-0.555, 2.35, 0.215, 0.6),
    wood(0.34, 2.35, 0.215, 0.6),
    ...doorGlass(x, s),
    ...grip(mid + d * 0.115, s),
  ];
}
function grip(x: number, s: number) {
  const at = (z: number, r = 1.665) => point(x, s * r, z);
  return [
    tube(at(1.76), at(2.025), 0.018, brass),
    ...[1.76, 2.025].map((z) => tube(at(z, 1.59), at(z), 0.018, brass)),
  ];
}
function doorGlass(x: number, s: number) {
  const y = s * 1.59;
  return [
    ...sides.map((d) =>
      box(x + 0.32 * d - 0.02, y - 0.035, 2.35, 0.04, 0.07, 0.6, oak),
    ),
    ...[2.35, 2.91].map((z) =>
      box(x - 0.3, y - 0.035, z, 0.6, 0.07, 0.04, oak),
    ),
    {
      ...box(x - 0.3, y - 0.015, 2.39, 0.6, 0.03, 0.52, 0x697577, 'litGlass'),
      alpha: 0.46,
    },
    ...[-2, -1, 0, 1, 2].map((i) =>
      box(
        x + i * 0.1 - 0.01,
        s * 1.62 - 0.01,
        2.39,
        0.02,
        0.02,
        0.52,
        0x342c28,
      ),
    ),
  ];
}
function wall(v: CiwlStudy, s: number) {
  const doors = v === 'ciwl1180' ? doorBays : [];
  return expressPart('wall:' + s, [
    ...expressWallPanels(v, s, doors),
    ...expressWindows(v).flatMap(({ x, width }) =>
      windowBay('wr4u', s, x, width, false),
    ),
    ...expressSmallWindows(v).flatMap(({ x, width }) =>
      windowBay('wr4u', s, x, width, true),
    ),
    ...[1.46, 2.13, 3.155].flatMap((z) =>
      wallSpans(z > 3 ? [] : doors).map(([a, b]) =>
        box(a, s * 1.51 - 0.016, z, b - a, 0.032, 0.028, oak),
      ),
    ),
    ...diningEmblem(s),
    ...(v === 'ciwl1180'
      ? doorBays.map(({ x }) =>
          box(x - 1.32, s * 1.551 - 0.07, 3.155, 2.64, 0.14, 0.045, 0x35312d),
        )
      : []),
  ]);
}
function slidingDoors() {
  return sides.flatMap((s) =>
    doorBays.flatMap(({ x }, i) =>
      sides.map((d) =>
        expressPart('cargo:' + s + ':' + d + ':ciwl:' + i, cargoDoors(x, s, d)),
      ),
    ),
  );
}
export function ciwlBody(v: CiwlStudy) {
  return [
    ...sides.map((s) => wall(v, s)),
    brakeCabInterior(
      'express:brake-interior',
      'express',
      point(8.49, -0.57, 1.3),
      Math.PI,
    ),
    ...(v === 'ciwl1180' ? slidingDoors() : []),
    ...expressEntrances(v, false),
    v === 'ciwl1868'
      ? sleeperInterior()
      : expressPart('sorting', [
          box(-0.02, -1.37, 1.3, 0.04, 2.02, 2.1, oak),
          box(5.42, -1.35, 1.32, 2.53, 0.51, 0.82, oak),
          ...[2.15, 2.54, 2.93].map((z) =>
            box(5.42, -1.35, z, 2.53, 0.51, 0.038, 0xa96a3b),
          ),
        ]),
  ];
}
export function ciwlRoof(v: CiwlStudy) {
  const vents = v === 'ciwl1180' ? [-6, 0, 6] : [-6, -3, 0, 3, 6];
  return [
    ...diningRoof('wr4u').filter((p) => p.id !== 'express:roof-vents'),
    expressPart(
      'roof-vents',
      vents.flatMap((x) => [
        tube(point(x, 0, 3.88), point(x, 0, 4.07), 0.07, oak),
        tube(point(x, 0, 4.05), point(x, 0, 4.09), 0.115, 0x363737),
      ]),
    ),
  ];
}
