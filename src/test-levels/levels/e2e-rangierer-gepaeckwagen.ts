import type { TestLevel } from '../kit';
import { coachState } from './e2e-rangierer-abteilwagen';
export const level: TestLevel = {
  id: 'e2e-rangierer-gepaeckwagen',
  title: { name: 'Testebene', kind: 'Fritz am Einstieg des Pw4ü' },
  build: () => coachState('pw4u'),
};
