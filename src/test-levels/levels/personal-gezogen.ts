import { personnelState } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'personal-gezogen',
  title: { name: 'Testebene', kind: 'Rangierfahrt gezogen' },
  build: () => personnelState('gezogen'),
};
