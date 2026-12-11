import { locoSlotsState } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-rangierer-loks',
  title: { name: 'Testebene', kind: 'Rangierer auf allen Loks' },
  build: locoSlotsState,
};
