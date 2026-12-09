import { personnelCurveState } from '../kit-curves';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-personal-bogen-pw3',
  title: { name: 'Testebene', kind: 'Packwagen geschoben im Bogen' },
  build: () => personnelCurveState('pw3'),
};
