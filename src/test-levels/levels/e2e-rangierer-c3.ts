import type { TestLevel } from '../kit';
import { coachState } from './e2e-rangierer-abteilwagen';

export const level: TestLevel = {
  id: 'e2e-rangierer-c3',
  title: { name: 'Testebene', kind: 'Fritz auf der Bremserhaustreppe des C3' },
  build: () => coachState('c3'),
};
