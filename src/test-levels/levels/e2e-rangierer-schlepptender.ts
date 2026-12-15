import { locoSlotsState } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-rangierer-schlepptender',
  title: { name: 'Testebene', kind: 'Rangierer auf Führerhausleitern' },
  build: () => {
    const s = locoSlotsState();
    for (const c of s.consists) c.shunterEnd = 1;
    return s;
  },
};
