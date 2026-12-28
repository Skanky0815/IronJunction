import { personnelState } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'personal-zug',
  title: { name: 'Testebene', kind: 'Zugfahrt geschoben' },
  build: () => personnelState('zug'),
};
