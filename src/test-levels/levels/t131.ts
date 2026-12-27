import { previewCity } from '../../review/city-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 't131',
  title: {
    name: 'Oldenburg · T 13 und T 13.1',
    kind: '219 · Nassdampf und 286 · Heißdampf',
  },
  build: () =>
    locoComparison(
      'Oldenburg',
      [previewCity('t13o'), previewCity('t131')],
      32,
      14.4,
      13.4,
    ),
};
