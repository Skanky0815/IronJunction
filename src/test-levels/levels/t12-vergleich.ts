import { cityKeys, previewCity } from '../../review/city-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 't12-vergleich',
  title: {
    name: 'Preußische T 9.3 · T 11 · T 12',
    kind: 'Halle 7081 · 7510 · Berlin 8703',
  },
  build: () =>
    locoComparison(
      'Preußische Tenderloks',
      cityKeys.map(previewCity),
      45,
      14.4,
      13.4,
    ),
};
