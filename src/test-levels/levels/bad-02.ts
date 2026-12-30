import { wideBadenTrain } from '../../review/baden-local';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'bad-02',
  title: {
    name: 'Badische Plattformwagen',
    kind: 'Badische VI c · ABBi bad 03 · ABCCi bad 02 · CCi bad 02',
  },
  build: () =>
    scene(wideBadenTrain(), 'Badische VI c mit drei Vierachsern', 'baden'),
};
