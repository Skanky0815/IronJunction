import { personnelState } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-personal-halt',
  title: { name: 'Testebene', kind: 'Rangierverband im Stillstand' },
  build: () => personnelState('halt'),
};
