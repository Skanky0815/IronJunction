import { uncouplingState } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-rangierer-steigt',
  title: { name: 'Testebene', kind: 'Rangierer steigt vom Tritt' },
  build: () => uncouplingState('climb'),
};
