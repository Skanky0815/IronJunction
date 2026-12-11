import { uncouplingState } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-rangierer-bueckt',
  title: { name: 'Testebene', kind: 'Rangierer bückt sich unter den Puffer' },
  build: () => uncouplingState('duck'),
};
