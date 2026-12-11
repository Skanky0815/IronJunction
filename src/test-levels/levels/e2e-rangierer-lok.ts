import { locoLadderState } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-rangierer-lok',
  title: { name: 'Testebene', kind: 'Rangierer steigt auf die Lok' },
  build: locoLadderState,
};
