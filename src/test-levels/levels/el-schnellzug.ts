import { elExpressPreview } from '../../review/el-express';
import { elExpressKeys } from '../../shared/bad-express';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'el-schnellzug',
  title: { name: 'E.L. · Schnellzugwagen', kind: 'PPü 40340 · ABBü 1901' },
  build: () =>
    scene(
      elExpressKeys.map(elExpressPreview),
      'Gastell · 1904 und 1897',
      'elsass',
    ),
};
