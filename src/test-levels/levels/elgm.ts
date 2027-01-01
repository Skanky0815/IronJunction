import { elGmWagon } from '../../review/el-gm';
import type { TestLevel } from '../kit';
import { scene } from './wue08';

export const level: TestLevel = {
  id: 'elgm',
  title: { name: 'E.L. · Gm II b 3', kind: 'Blatt 83 · 33106 und 33184' },
  build: () =>
    scene(
      [
        elGmWagon(false, 'crates'),
        { ...elGmWagon(true, 'grain'), facing: -1 as const },
      ],
      'E.L. Gm',
      'elsass',
    ),
};
