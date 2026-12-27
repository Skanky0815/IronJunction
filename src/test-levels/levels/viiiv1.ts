import { viiiv1Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
import { VIIIV1 } from '../../shared/s3-geometry';
export const level: TestLevel = {
  id: 'viiiv1',
  title: {
    name: 'Sächsische VIII V1 · 146',
    kind: 'Abnahme · Hartmann 1900 · sä 3 T15',
  },
  build() {
    return locoComparison(
      'VIII V1',
      [viiiv1Vehicle()],
      40,
      20 + VIIIV1.half,
      22,
    );
  },
};
