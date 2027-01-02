import { regionalIds, regionalStudy } from '../../review/regional-studies';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'land-wagen',
  title: { name: 'Mecklenburg und Oldenburg', kind: 'X 4920 · Venmz 16 614' },
  build: () =>
    scene(regionalIds.map(regionalStudy), 'X und Venmz', 'mecklenburg'),
};
