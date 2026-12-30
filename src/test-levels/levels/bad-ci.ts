import { badenCiTrain } from '../../review/baden-local';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'bad-ci',
  title: {
    name: 'Badische Plattformwagen',
    kind: 'Badische VI c · Ci bad 92 · Ci bad 10',
  },
  build: () =>
    scene(
      badenCiTrain(),
      'Badische VI c mit zwei Wagen der III. Klasse',
      'baden',
    ),
};
