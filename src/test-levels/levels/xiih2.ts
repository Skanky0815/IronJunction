import { xiih2Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
import { XIIH2 } from '../../shared/s3-geometry';
export const level: TestLevel = {
  id: 'xiih2',
  title: {
    name: 'Sächsische XII H2 · 651',
    kind: 'Abnahme · Hartmann 1910 · sä 2′2′ T16',
  },
  build() {
    return locoComparison('XII H2', [xiih2Vehicle()], 40, 20 + XIIH2.half, 22);
  },
};
