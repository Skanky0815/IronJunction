import { viiiv1Vehicle } from '../../review/s3-vehicle';
import { summerPreview } from '../../review/saxon-summer';
import { scene } from './wue08';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'saxsummer',
  title: {
    name: 'Sächsische Sommerwagen',
    kind: 'VIII V1 · 146 mit Sommerwagen 6046 und Umbau IV. Klasse',
  },
  build: () =>
    scene(
      [viiiv1Vehicle(), summerPreview('saxSummer'), summerPreview('saxFourth')],
      'VIII V1 · Sommerwagen und Umbau IV. Klasse',
      'sachsen',
    ),
};
