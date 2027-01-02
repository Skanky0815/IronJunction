import { elOqrWagon } from '../../review/el-oqr';
import type { TestLevel } from '../kit';
import { scene } from './wue08';

export const level: TestLevel = {
  id: 'eloqr',
  title: { name: 'E.L. · Oqr', kind: 'Skizze 129 · 2406 und 2405' },
  build: () =>
    scene(
      [elOqrWagon(false), { ...elOqrWagon(true, 'coal'), facing: -1 as const }],
      'E.L. Oqr',
      'elsass',
    ),
};
