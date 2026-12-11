import { testgleisState } from './e2e-testgleis';
import type { TestLevel } from '../kit';

function build() {
  const s = testgleisState();
  s.time = 21 * 3600 - 2;
  s.paused = true;
  return s;
}

export const level: TestLevel = {
  id: 'e2e-dienstende',
  title: { name: 'Testgleis', kind: 'Kurz vor Dienstende um 21 Uhr' },
  build,
};
