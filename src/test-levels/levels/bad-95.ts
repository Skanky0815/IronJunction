import { olderBadenTrain } from '../../review/baden-local';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'bad-95',
  title: {
    name: 'Badische Plattformwagen',
    kind: 'Badische VI c · BCi bad 95 · Bi bad 98',
  },
  build: () =>
    scene(olderBadenTrain(), 'Badische VI c mit zwei Plattformwagen', 'baden'),
};
