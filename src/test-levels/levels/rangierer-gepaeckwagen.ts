import type { TestLevel } from '../kit';
import { coachState } from './rangierer-abteilwagen';
export const level: TestLevel = {
  id: 'rangierer-gepaeckwagen',
  title: { name: 'Testebene', kind: 'Fritz am Einstieg des Pw4ü' },
  build: () => coachState('pw4u'),
};
