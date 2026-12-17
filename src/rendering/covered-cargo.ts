import { freightSacks } from './freight-sacks';
import { parcel } from './cargo-parcel';
import type { Vehicle } from '../shared/types';
import { boardRow } from './cargo-boards';
import { freightCrate, CRATE_SIZES } from './luggage-crate';
import { wagonPart } from './goods-wagon-primitives';

export type CoveredLoad = 'empty' | 'boards' | 'crates' | 'potatoes' | 'grain';

export function coveredLoad(v: Pick<Vehicle, 'load' | 'cargo'>): CoveredLoad {
  if (v.load <= 0) return 'empty';
  if (v.cargo === 'Kartoffeln') return 'potatoes';
  if (v.cargo === 'Getreidesäcke') return 'grain';
  return v.cargo === 'Schnittholz' ? 'boards' : 'crates';
}

export function coveredCargo(load: CoveredLoad, length: number) {
  if (load === 'empty') return [];
  if (load === 'crates') return g10Crates();
  if (load === 'potatoes' || load === 'grain')
    return [
      wagonPart(
        'cargo:' + load,
        [-0.87, 0.87].flatMap((y) => freightSacks(0, y, 1.32, load)),
      ),
    ];
  return [
    wagonPart(
      'cargo:boards',
      Array.from({ length: 6 }, (_, i) =>
        boardRow(length, 2.4, 8, 1.32 + i * 0.13, 0.13),
      ).flat(),
    ),
  ];
}

export function g10Crates() {
  return [
    wagonPart(
      'cargo:crates',
      [-1, 1].flatMap((side) => [
        ...freightCrate(-0.77, side * 0.9 - 0.31, 1.32, CRATE_SIZES.medium),
        ...freightCrate(0.18, side * 0.97 - 0.225, 1.32, CRATE_SIZES.small),
        ...parcel(-0.67, side * 0.9 - 0.26, 1.32 + CRATE_SIZES.medium.height),
      ]),
    ),
  ];
}
