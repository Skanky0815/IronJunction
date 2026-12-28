import type { TestLevel } from '../kit';
import { coachState } from './rangierer-abteilwagen';

export const level: TestLevel = {
  id: 'rangierer-c3',
  title: { name: 'Testebene', kind: 'Fritz auf der Bremserhaustreppe des C3' },
  build: () => coachState('c3'),
};
