import type { TestLevel } from '../kit';
import { atOutdoorStand } from './e2e-bw-wartung';

export const level: TestLevel = {
  id: 'e2e-bw-entschlacken',
  title: { name: 'Testebene', kind: 'T 3 an der Schlackengrube' },
  build: () => atOutdoorStand('pit'),
};
