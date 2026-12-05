import { luggageCrate } from './luggage-crate';
import type { CrateSize } from './luggage-crate';
import { point } from './modular/assembly';
import { pwPart } from './pw-spec';

export function pwLuggage() {
  const layout: [CrateSize, number, number, number][] = [
    ['large', -0.62, -0.62, 1.3],
    ['medium', 0.61, -0.68, 1.3],
    ['medium', -0.58, 0.25, 1.3],
    ['small', 0.42, 0.28, 1.3],
    ['small', -0.5, -0.5, 2.185],
  ];
  return layout.map(([size, x, y, z], i) =>
    pwPart('luggage:' + i, luggageCrate(size), point(x, y, z)),
  );
}
