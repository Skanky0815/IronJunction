import type { TestLevel } from '../kit';
import { coachState } from './e2e-rangierer-abteilwagen';
export const level: TestLevel = {
  id: 'e2e-rangierer-durchgangswagen',
  title: { name: 'Testebene', kind: 'Fritz am Türeinstieg des BC4ü' },
  build: () => coachState('bc4u'),
};
