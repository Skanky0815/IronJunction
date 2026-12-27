import { wetKeys } from '../../shared/t13-layout';
import { previewCity } from '../../review/city-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 't13-vergleich',
  title: {
    name: 'T 13 · Bauart Union',
    kind: 'Preußen · Oldenburg · Elsaß-Lothringen',
  },
  build: () =>
    locoComparison(
      'T 13 · Bauart Union',
      wetKeys.map(previewCity),
      45,
      14.4,
      13.4,
    ),
};
