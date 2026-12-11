import { uncouplingState } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-rangierer-kuppelt',
  title: { name: 'Testebene', kind: 'Rangierer kuppelt ab' },
  build: () => uncouplingState('couple'),
};
