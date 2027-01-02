import { isMixed, mixedGoods } from '../shared/bay-mixed';
import { isGci } from '../shared/el-gci';
import { summerCar } from '../shared/saxon-summer';
import {
  prCompartment,
  bayRadius,
  isPrLocal,
  prPartition,
  prClass,
} from '../shared/pr-local';
import {
  badenCar,
  badenWideCar,
  baden99Car,
  pairedAB,
  type BadenWideKey,
} from '../shared/baden-local';
import { earlyCar } from '../shared/wue-early';
import { earlyRows, divider } from './wue-early';
import { point } from './modular/assembly';
import {
  american,
  localKey,
  localModels as localCars,
  platformBody,
  type PlatformCoachKey,
} from '../shared/bay-local-spec';
import { passengerShare, randomSeats, type Seating } from './seat-passengers';
import type { LocalKey } from '../shared/bay-local-spec';
import { box } from './platform-primitives';
const timber = 0x875738,
  partition = 0x755136;
function bench(
  x: number,
  s: number,
  depth: number,
  direction: number,
  soft = false,
) {
  const y = s === 1 ? 1.445 - depth : -1.445;
  const c = soft ? 0x823c32 : 0xae7648;
  return [
    box(x - 0.17, y + 0.05, 1.235, 0.34, depth - 0.1, 0.36, partition),
    box(x - 0.21, y, 1.58, 0.42, depth, 0.095, c),
    box(x + direction * 0.17 - 0.035, y, 1.672, 0.07, depth, 0.49, c),
    box(x + direction * 0.17 - 0.045, y, 2.13, 0.09, depth, 0.052, timber),
  ];
}
function closet(h: number, service: boolean) {
  const y = service ? 0.495 : -1.47;
  const x = -h + (service ? 1.49 : 1.04);
  return [
    box(x, y, 1.205, 0.052, service ? 0.975 : 0.925, 1.88, partition),
    box(
      -h + 0.08,
      service ? 0.49 : -0.6,
      1.205,
      service ? 0.7 : x + h - 0.08,
      0.055,
      1.88,
      timber,
    ),
    ...(service
      ? [
          box(-h + 0.22, 0.54, 1.92, 0.43, 0.84, 0.065, 0xc49052),
          ...bench(-h + 1.12, 1, 0.65, 1),
        ]
      : [box(-h + 0.26, -1.34, 1.22, 0.44, 0.47, 0.42, 0xc4beac)]),
  ];
}
function centralCloset(v: PlatformCoachKey) {
  if (isPrLocal(v) || v === 'badCid87') return [];
  const car = localCars[v];
  const main = closetAt(car.centers[car.toilet], false);
  return v === 'badABCCi02'
    ? [...main, ...closetAt(car.centers[4], true)]
    : main;
}
function closetAt(x: number, opposite: boolean) {
  return [
    ...[-0.52, 0.47].map((d) =>
      box(x + d, opposite ? 0.495 : -1.47, 1.205, 0.05, 0.975, 1.88, partition),
    ),
    box(x - 0.52, opposite ? 0.49 : -0.545, 1.205, 1.04, 0.055, 1.88, timber),
    box(x - 0.22, opposite ? 0.87 : -1.34, 1.22, 0.44, 0.47, 0.42, 0xc4beac),
  ];
}
function seatBays(v: LocalKey, s: number) {
  if (v === 'prDi94') return [-3, -1, 1, 3];
  if (v === 'prCi91') return [-3.2, -1.6, 0, 1.6, 3.2];
  if (isPrLocal(v)) return localCars[v].centers;
  if (badenCar(v)) {
    const c = localCars[v];
    if (badenWideCar(v) || baden99Car(v))
      return c.centers.filter(
        (_, i) => i !== c.toilet && !(v === 'badABCCi02' && i === 4),
      );
    return c.centers.filter(
      (_, i) =>
        (s > 0 && v !== 'badCi10' && v !== 'badABBi96') || i !== c.toilet,
    );
  }
  if (american(v)) {
    const xs =
      v === 'wueBC39'
        ? [-5.08, -3.67, -2.22, -0.8, 0.65, 2.1, 3.55, 5.0]
        : [-5.12, -3.8, -2.48, -1.16, 1.16, 2.48, 3.8, 5.12];
    return xs.filter((x) => s > 0 || x !== -2.22);
  }
  return v === 'di08'
    ? [-4.18, -2.4, -0.76, 2.1, 4.18]
    : localCars[v].centers.filter((x) => s > 0 || x !== 0);
}
const group = (xs: number[], n: number, depth: number, soft = false) =>
  xs.map((x, i) => ({ x, n, depth, soft, direction: i % 2 ? 1 : -1 }));
function seatRows(v: LocalKey, s: number) {
  const gap = prCompartment(v) ? bayRadius(v) - 0.31 : 0.4;
  return seatBays(v, s).flatMap((x) => [x - gap, x + gap]);
}
function wideRows(v: BadenWideKey, s: number) {
  return group(seatRows(v, s), 2, 1.13).map((r) => {
    const single =
      v === 'badABBi03'
        ? s < 0
          ? r.x < -1.03
          : r.x < -5.35
        : v === 'badABCCi02' && s < 0 && (r.x < -5.3 || (r.x > 0 && r.x < 2.1));
    return {
      ...r,
      soft: v === 'badABBi03' || (v === 'badABCCi02' && r.x < 0),
      n: single ? 1 : 2,
      depth: single ? 0.83 : 1.13,
    };
  });
}
function rows(v: LocalKey, s: number) {
  if (isGci(v) || isMixed(v)) return gciRows(v);
  if (summerCar(v))
    return group([-3, -2.12, -1.69, -0.81, 0.81, 1.69, 2.12, 3], 2, 1.1);
  if (badenWideCar(v)) return wideRows(v, s);
  if (pairedAB(v))
    return group(seatRows(v, s), 2, 1.13, true).map((row) =>
      row.x < -3 && s < 0 ? { ...row, n: 1, depth: 0.88 } : row,
    );
  if (v === 'badCi10')
    return group(seatRows(v, s), s > 0 ? 3 : 2, s > 0 ? 1.38 : 0.99);
  if (earlyCar(v)) return earlyRows(v, s);
  if (platformBody(v)) {
    const xs = seatRows(v, s);
    return group(xs, 2, 1.13).map((r) => ({
      ...r,
      soft:
        (isPrLocal(v) && Number(prClass(v, r.x)) <= 2) ||
        v === 'badBi12' ||
        v === 'badBi98' ||
        (v === 'badBCi95' && r.x < -1.32) ||
        (v === 'badBCi11' && r.x < -1.82) ||
        (v === 'wueBC39' && r.x > 2.7),
    }));
  }
  return bayRows(v, s);
}
function bayRows(v: LocalKey, s: number) {
  if (v === 'bcl05')
    return [
      ...(s < 0
        ? group([-1.35, -0.3], 2, 1.13)
        : group([-2.6, -1.7, -1.24, -0.26], 3, 1.39)),
      ...(s < 0
        ? group([0.32, 1.25, 1.73, 2.66], 1, 0.85, true)
        : group([0.32, 1.25, 1.73, 2.66], 2, 1.19, true)),
    ];
  if (s < 0)
    return [
      ...group([-1.42, -0.57, -0.09, 0.92, 1.42], 2, 1),
      { x: 2.59, n: 3, depth: 1.39, direction: 1, soft: false },
    ];
  const xs = [-2.59, -1.72, -1.16, -0.28, 0.21, 1.11, 1.57, 2.59];
  return group(v === 'cl06b' ? xs.slice(2) : xs, 3, 1.39);
}
export function localSeats(v: LocalKey) {
  if (v === 'oldPost' || v === 'wueGep' || v === 'prPPost86' || v === 'prPwi99')
    return [];
  return [-1, 1].flatMap((s) =>
    rows(v, s).flatMap(({ x, n, depth, direction }, i) =>
      Array.from({ length: n }, (_, j) => ({
        id: 'seat:' + s + ':' + i + ':' + j,
        position: point(
          x - direction * 0.05,
          s * (1.445 - (depth * (j + 0.5)) / n),
          1.675,
        ),
        angle: direction > 0 ? Math.PI : 0,
      })),
    ),
  );
}
export const localPassengers = (v: LocalKey, count: number, seed: string) =>
  randomSeats(localSeats(v), count, seed, 0.456);
export const LOCAL_SEATING: Seating = {
  count: (v) => passengerShare(localCars[localKey(v.model)!].seats)(v),
  parts: (v, n) => localPassengers(localKey(v.model)!, n, v.id),
};
function partitionX(v: LocalKey) {
  if (v === 'badABBi03') return -3.35;
  if (v === 'badABCCi02') return -5.34;
  if (pairedAB(v)) return -3.09;
  if (v === 'badBCi95') return -1.32;
  if (v === 'prDi91' || v === 'prDi94') return 0;
  return prPartition(v);
}
export function localInterior(v: LocalKey, h: number) {
  const split = partitionX(v);
  return [
    box(-h, -1.48, 1.126, 2 * h, 2.96, 0.093, timber, 'timber'),
    ...(isMixed(v) || isGci(v) || summerCar(v)
      ? []
      : earlyCar(v)
        ? divider(v)
        : platformBody(v)
          ? centralCloset(v)
          : closet(h, false)),
    ...(v === 'cl06b' ? closet(h, true) : []),
    ...[-1, 1].flatMap((s) => [
      ...rows(v, s).flatMap((r) => bench(r.x, s, r.depth, r.direction, r.soft)),
      ...(v === 'bcl05' || v === 'badBCi11' || split !== undefined
        ? [
            box(
              v === 'badBCi11' ? -1.94 : (split ?? 0) - 0.028,
              s > 0 ? 0.36 : -1.48,
              1.205,
              0.056,
              1.12,
              1.98,
              partition,
            ),
          ]
        : []),
    ]),
  ];
}

function gciRows(v: LocalKey) {
  return v === 'elMan' || mixedGoods(v)
    ? []
    : group(
        [-3.39, -2.61, -1.97, -1.19, -0.55, 0.55, 1.19, 1.97, 2.61, 3.39],
        2,
        1.1,
      );
}
