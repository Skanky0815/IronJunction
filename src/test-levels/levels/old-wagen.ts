import { oldKeys, oldPreview } from '../../review/oldenburg-coaches';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'old-wagen',
  title: { name: 'Oldenburg', kind: 'C 2762 · ABC4ü 652' },
  build: () =>
    scene(oldKeys.map(oldPreview), 'Oldenburg · Personenwagen', 'oldenburg'),
};
