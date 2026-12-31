import { baden99Train } from '../../review/baden-local';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'bad-99',
  title: {
    name: 'Badische Plattformwagen',
    kind: 'Badische VI c · ABBi bad 99 · CCi bad 99',
  },
  build: () =>
    scene(baden99Train(), 'Badische VI c mit zwei Vierachsern', 'baden'),
};
