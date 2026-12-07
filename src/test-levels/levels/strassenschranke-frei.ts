import { level as occupied } from './strassenschranke';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'strassenschranke-frei',
  title: { name: 'Testebene', kind: 'Straßenübergang mit freiem Block' },
  build: () => {
    const s = occupied.build();
    s.consists = [];
    s.vehicles = {};
    return s;
  },
};
