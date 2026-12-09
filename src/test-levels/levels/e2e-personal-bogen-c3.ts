import { personnelCurveState } from '../kit-curves';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-personal-bogen-c3',
  title: { name: 'Testebene', kind: 'Personenwagen geschoben im Bogen' },
  build: () => personnelCurveState('c3'),
};
