import { point } from './modular/assembly';
import { P8 } from './p8-spec';
import { P8_WATER_HATCH } from './p8-tender';
export const P8_SAND_INLET = point(3.1, 0, 3.86);
export const P8_SAND_HINGE = point(3.1, -0.36, 3.82);
export const P8_WATER_HINGE = point(
  P8_WATER_HATCH.x - 0.3,
  0,
  2.68 + P8.tenderRise + 0.04,
);
