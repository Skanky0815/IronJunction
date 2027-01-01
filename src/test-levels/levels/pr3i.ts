import { studyCoach } from '../../review/sax-express-preview';
import { prussianKeys } from '../../shared/prussian-three-axle';
import type { TestLevel } from '../kit';
import { scene } from './wue08';

function coaches(facing: 1 | -1) {
  return prussianKeys.map((key) => ({ ...studyCoach(key), facing }));
}

export function levels(): TestLevel[] {
  return ([1, -1] as const).map((facing) => ({
    id: facing === 1 ? 'pr3i' : 'pr3i-gegen',
    title: {
      name: 'Preußische Dreiachser',
      kind: '6 Varianten · BC3i als Vergleich',
    },
    build: () => scene(coaches(facing), 'Preußische Dreiachser', 'preussen'),
  }));
}
