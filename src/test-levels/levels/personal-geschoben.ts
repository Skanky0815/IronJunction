import { personnelState } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'personal-geschoben',
  title: { name: 'Testebene', kind: 'Rangierfahrt geschoben' },
  build: () => personnelState('geschoben'),
};
