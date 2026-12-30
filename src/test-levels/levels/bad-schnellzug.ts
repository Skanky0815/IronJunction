import { badPreview } from '../../review/bad-express-preview';
import { previewP8 } from '../../review/p8-comparison';
import { badExpressKeys } from '../../shared/bad-express';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'bad-schnellzug',
  title: {
    name: 'Badischer Schnellzug',
    kind: 'Badische P 8 · PPü 06 · ABBü 07 · CCü 07',
  },
  build: () =>
    scene(
      [previewP8('baden'), ...badExpressKeys.map(badPreview)],
      'Badische P 8 mit D-Zug',
      'baden',
    ),
};
