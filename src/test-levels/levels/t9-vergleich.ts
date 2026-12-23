import { t9Keys, previewCity } from '../../review/city-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 't9-vergleich',
  title: { name: 'T 9.3 und T 9', kind: 'Preußen 7081 · Württemberg 1102' },
  build: () =>
    locoComparison('T 9 im Vergleich', t9Keys.map(previewCity), 33, 15, 13.7),
};
