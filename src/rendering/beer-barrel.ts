import type { Vehicle } from '../shared/types';
import { point } from './modular/assembly';
import { tube } from './platform-primitives';

export function beerBarrel(x: number, y: number, z: number) {
  const at = (h: number) => point(x, y, z + h);
  return [
    tube(at(0), at(0.82), 0.267, 0x966134, 'platformWood'),
    tube(at(0.15), at(0.67), 0.29, 0xa36b38, 'platformWood'),
    ...[0.04, 0.15, 0.625, 0.735].map((h) =>
      tube(
        at(h),
        at(h + 0.045),
        h < 0.1 || h > 0.7 ? 0.28 : 0.302,
        0x373731,
        'platformIron',
      ),
    ),
    tube(at(0.82), at(0.831), 0.238, 0xba8751, 'platformWood'),
  ];
}

export function barrelCount(v: Vehicle) {
  return v.cargo === 'Bier' ? Math.ceil((6 * v.load) / v.capacity) : 0;
}
