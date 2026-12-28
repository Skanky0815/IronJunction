import { uncouplingState } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'rangierer-geht',
  title: { name: 'Testebene', kind: 'Rangierer geht zur Trennstelle' },
  build: () => uncouplingState('walk'),
};
