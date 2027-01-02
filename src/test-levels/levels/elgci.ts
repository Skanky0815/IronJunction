import { gciPreview } from '../../review/el-gci';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'elgci',
  title: { name: 'E.L. · Gci', kind: 'Skizze 70 · 32538 und 32539' },
  build: () =>
    scene(
      [gciPreview('elDietrich'), gciPreview('elMan')],
      'E.L. Gci',
      'elsass',
    ),
};
