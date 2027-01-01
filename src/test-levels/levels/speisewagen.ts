import { diningPreview } from '../../review/dining';
import { diningKeys } from '../../shared/dining-coaches';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'speisewagen',
  title: { name: 'Speisewagen', kind: 'WR4ü 1883 · WR6ü 0758' },
  build: () =>
    scene(diningKeys.map(diningPreview), 'Speisewagen', 'speisewagen'),
};
