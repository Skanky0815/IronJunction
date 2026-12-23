import { t92Keys, previewCity } from '../../review/city-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 't92-vergleich',
  title: { name: 'T 9.2 und T 9.3', kind: 'Mainz 1832 · Halle 7081' },
  build: () =>
    locoComparison('T 9 im Vergleich', t92Keys.map(previewCity), 33, 15, 13.7),
};
