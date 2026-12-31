import { cidTrain } from '../../review/baden-local';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'bad-87',
  title: {
    name: 'Badische Plattformwagen',
    kind: 'Badische VI c · Cid 87 Nr. 7963 · Ci bad 92',
  },
  build: () =>
    scene(cidTrain(), 'Badische VI c mit zwei Wagen der III. Klasse', 'baden'),
};
