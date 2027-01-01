import { packages, type PackageKind } from './covered-packages';
import { freightSacks, type SackKind } from './freight-sacks';
import { parcel } from './cargo-parcel';
import type { Vehicle } from '../shared/types';
import { boardRow } from './cargo-boards';
import { freightCrate, CRATE_SIZES } from './luggage-crate';
import { wagonPart } from './goods-wagon-primitives';

export type CoveredLoad =
  'empty' | 'boards' | 'crates' | Exclude<SackKind, 'mixed'> | PackageKind;
const specialized = new Map<string, CoveredLoad>([
  ['Malz', 'malt'],
  ['Mehl', 'flour'],
  ['Zucker', 'sugar'],
  ['Salz', 'salt'],
  ['Leere Fässer', 'barrels'],
  ['Leere Stückgutkisten', 'returns'],
  ['Weißblech', 'tinplate'],
  ['Konserven', 'cans'],
  ['Expressgut', 'express'],
]);

export function coveredLoad(v: Pick<Vehicle, 'load' | 'cargo'>): CoveredLoad {
  if (v.load <= 0 || v.cargo === 'Vieh') return 'empty';
  if (v.cargo === 'Kartoffeln') return 'potatoes';
  if (v.cargo === 'Getreidesäcke') return 'grain';
  return (
    specialized.get(v.cargo) ??
    (v.cargo === 'Schnittholz' ? 'boards' : 'crates')
  );
}

export function coveredCargo(load: CoveredLoad, length: number) {
  if (load === 'empty') return [];
  if (load === 'crates') return g10Crates();
  if (
    load === 'barrels' ||
    load === 'returns' ||
    load === 'tinplate' ||
    load === 'cans' ||
    load === 'express'
  )
    return [
      wagonPart(
        'cargo:' + load,
        [-0.87, 0.87].flatMap((y) => packages(load, y)),
      ),
    ];
  if (load !== 'boards')
    return [
      wagonPart(
        'cargo:' + load,
        [-0.87, 0.87].flatMap((y) => sackStack(y, load)),
      ),
    ];
  return boards(length);
}
function boards(length: number) {
  return [
    wagonPart(
      'cargo:boards',
      Array.from({ length: 6 }, (_, i) =>
        boardRow(length, 2.4, 8, 1.32 + i * 0.13, 0.13),
      ).flat(),
    ),
  ];
}

export function g10Crates(partial = false) {
  return [
    wagonPart(
      'cargo:crates',
      [-1, 1].flatMap((side) => [
        ...freightCrate(-0.77, side * 0.9 - 0.31, 1.32, CRATE_SIZES.medium),
        ...(partial ? [] : extraCrates(side)),
      ]),
    ),
  ];
}

function extraCrates(side: number) {
  return [
    ...freightCrate(0.18, side * 0.97 - 0.225, 1.32, CRATE_SIZES.small),
    ...parcel(-0.67, side * 0.9 - 0.26, 1.32 + CRATE_SIZES.medium.height),
  ];
}

function sackStack(y: number, kind: SackKind) {
  if (kind === 'potatoes' || kind === 'grain')
    return freightSacks(0, y, 1.32, kind);
  return [
    ...freightSacks(-0.59, y, 1.32, kind, 5),
    ...freightSacks(0.51, y, 1.32, kind, 4),
  ];
}
