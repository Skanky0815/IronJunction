import { badenFourTrain } from '../../review/baden-local';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'bad-vier',
  title: {
    name: 'Badische Plattformwagen',
    kind: 'Badische VI c · ABBi bad 96 · CCi bad 97',
  },
  build: () =>
    scene(badenFourTrain(), 'Badische VI c mit zwei Vierachsern', 'baden'),
};
