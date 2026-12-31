import { isPrLocal } from '../shared/pr-local';
import { prWall, prPaint } from './pr-local';
import {
  badenCar,
  badenWideCar,
  middleClassSigns,
  badenBogieCar,
  baden99Car,
  pairedAB,
} from '../shared/baden-local';
import { earlyTrim, earlyPaint } from './wue-early';
import { earlyCar } from '../shared/wue-early';
import { platformBodies } from '../shared/bay-local-spec';
import { bayGreen } from './bay-express';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { glazed, sideWallWithOpening, WAGON_GLASS } from './wagon-glass';
type Car = keyof typeof platformBodies;
const paint = (v: Car) =>
  v === 'badCid87'
    ? 0x454933
    : badenCar(v)
      ? 0x2d4435
      : earlyCar(v)
        ? earlyPaint[v]
        : v === 'wueBC39' || v === 'wueGep'
          ? 0x485039
          : v === 'wueC72'
            ? 0x99978c
            : v === 'di08'
              ? 0x89887e
              : 0x743c2e;
const black = 0x262724;
export function swabianPaint(parts: Part[], v: Car) {
  if (isPrLocal(v)) return prPaint(parts, v);
  return parts.map((part) => ({
    ...part,
    shapes: part.shapes.map((shape) =>
      shape.color === bayGreen
        ? { ...shape, color: paint(v) }
        : shape.color === 0xc0cbbd
          ? {
              ...shape,
              color:
                v === 'badCid87' ? 0x555650 : badenCar(v) ? 0xc3c1b6 : 0xaaa79a,
            }
          : shape,
    ),
  }));
}
const opening = (x: number, r: number, wc = false) => ({
  from: x - r,
  to: x + r,
  bottom: 2.075,
  top: 2.99,
  wc,
});
function bays(v: Car, s: number) {
  const { centers, toilet } = platformBodies[v];
  return centers.flatMap((x, i) => {
    if (earlyCar(v))
      return [opening(x, platformBodies[v].family === 'C' ? 0.323 : 0.363)];
    if (v === 'badABCCi02' && i === 4) return [opening(x, 0.23, s > 0)];
    if (i === toilet) return [opening(x, 0.23, s < 0)];
    if (badenWideCar(v))
      return [
        opening(x, v === 'badABBi03' ? 0.605 : v === 'badCCi02' ? 0.49 : 0.54),
      ];
    if (badenBogieCar(v) || baden99Car(v)) {
      const r = pairedAB(v) ? 0.279 : 0.24;
      return [-1, 1].map((side) => opening(x + side * (r + 0.042), r));
    }
    if (badenCar(v) && v !== 'badCi01') return badenWindows(v, x);
    if (v === 'badCi01' || v === 'wueC72' || v === 'wueE' || v === 'wueE4')
      return [opening(x - 0.268, 0.221), opening(x + 0.268, 0.221)];
    return [opening(x, v === 'ci05' ? 0.395 : 0.285)];
  });
}
export function swabianWall(v: Car, s: number) {
  const { half } = platformBodies[v];
  if (isPrLocal(v)) return prWall(v, s);
  const openings = bays(v, s);
  return [
    ...sideWallWithOpening(
      {
        at: s * 1.51 - 0.04,
        depth: 0.08,
        from: -half,
        to: half,
        bottom: 1.13,
        top: 3.155,
        color: paint(v),
        material: 'coachPaint',
      },
      openings,
    ),
    ...openings.flatMap(({ from, to, wc }) => windowBay(s, from, to, wc)),
    ...(v === 'badCid87' ? cidTrim(s) : trim(v, s)),
    ...(badenCar(v) && v !== 'badCid87' ? badenSigns(v, s) : []),
    ...(earlyCar(v) ? earlyTrim(v, s) : []),
  ];
}
function trim(v: Car, s: number) {
  const { half, centers } = platformBodies[v];
  return [
    ...[1.15, 2.035, 3.101].map((z) =>
      box(-half, s * 1.558 - 0.017, z, 2 * half, 0.034, 0.043, black),
    ),
    ...[-1, 1].map((e) =>
      box(
        e * (half - 0.045) - 0.028,
        s * 1.546 - 0.024,
        1.15,
        0.056,
        0.048,
        1.96,
        black,
      ),
    ),
    ...panels(v, s, centers),
  ];
}
function panels(v: Car, s: number, centers: number[]) {
  return [
    ...centers
      .slice(1)
      .map((x, i) =>
        box(
          (x + centers[i]) / 2 - 0.014,
          s * 1.553 - 0.009,
          1.2,
          0.028,
          0.018,
          0.83,
          paint(v),
        ),
      ),
  ];
}
function windowBay(s: number, a: number, b: number, wc: boolean) {
  const width = b - a;
  const y = s * 1.534;
  const wood = 0x9e693c;
  const pane = box(
    a + 0.048,
    y - 0.006,
    2.123,
    width - 0.096,
    0.012,
    0.818,
    wc ? 0xc2c8bc : WAGON_GLASS,
  );
  return [
    wc ? pane : glazed(pane),
    ...[a, b - 0.048].map((x) =>
      box(x, y - 0.03, 2.075, 0.048, 0.06, 0.915, wood),
    ),
    ...[2.075, 2.942].map((z) => box(a, y - 0.03, z, width, 0.06, 0.048, wood)),
    box(a - 0.04, y - 0.045, 2.99, width + 0.08, 0.09, 0.032, black),
  ];
}

function badenSigns(v: Car, s: number) {
  const xs = platformBodies[v].centers;
  return [xs[0], ...middleClassSigns(v), xs[xs.length - 1]].map((x) =>
    box(x - 0.21, s * 1.569 - 0.012, 1.48, 0.42, 0.024, 0.34, black),
  );
}

function cidTrim(s: number) {
  const { centers, half } = platformBodies.badCid87;
  const y = s * 1.564;
  return [
    ...centers.flatMap((x) =>
      [-1, 1].map((e) =>
        box(x + e * 0.414 - 0.016, y - 0.016, 1.14, 0.032, 0.032, 2, 0x35392b),
      ),
    ),
    ...centers.flatMap((x) =>
      [3.04, 3.095].map((z) =>
        box(x - 0.345, y - 0.016, z, 0.69, 0.032, 0.027, black),
      ),
    ),
    ...[-1, 1].map((e) =>
      box(e * (half - 0.04) - 0.03, y - 0.02, 1.14, 0.06, 0.04, 2, black),
    ),
    ...[centers[1], centers[3]].map((x) =>
      box(x - 0.155, y - 0.015, 1.695, 0.31, 0.03, 0.31, black),
    ),
  ];
}

function badenWindows(v: Car, x: number) {
  if (v === 'badCid87') return [opening(x, 0.347)];
  if (v === 'badCi92') return [opening(x, 0.309)];
  if (v === 'badCi10') return [opening(x, 0.46)];
  if (v === 'badBCi95')
    return x < 0
      ? [opening(x, 0.51)]
      : [opening(x - 0.27, 0.215), opening(x + 0.27, 0.215)];
  if (v === 'badBi98') return [opening(x, 0.525)];
  if (v === 'badBCi11') return [opening(x, x < -1.23 ? 0.555 : 0.455)];
  if (v === 'badDi11') return [opening(x, 0.485)];
  return [opening(x, 0.565)];
}
