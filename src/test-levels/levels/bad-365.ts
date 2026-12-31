import { badenEngine } from '../../review/baden-local';
import { kaiserstuhlWagon } from '../../review/kaiserstuhl';
import type { TestLevel } from '../kit';
import { scene } from './wue08';

export const level: TestLevel = {
  id: 'bad-365',
  title: {
    name: 'Kaiserstuhlbahn',
    kind: 'VI c · Baden 40501 und 40700–40702',
  },
  build: () =>
    scene(
      [
        badenEngine(),
        kaiserstuhlWagon(true),
        kaiserstuhlWagon(false, 'coal'),
        kaiserstuhlWagon(false, 'half', 1),
        kaiserstuhlWagon(false, 'empty', 2),
      ],
      'Kaiserstuhlbahn · offene Wagen von 1894',
      'baden',
    ),
};
