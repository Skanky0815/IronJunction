import { previewCity } from '../../review/city-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 't131p',
  title: {
    name: 'T 13.1 · Oldenburg und Preußen',
    kind: 'Oldenburg 286 und Königsberg 7910',
  },
  build: () =>
    locoComparison(
      'T 13.1',
      [previewCity('t131'), previewCity('t131p')],
      32,
      14.4,
      13.4,
    ),
};
