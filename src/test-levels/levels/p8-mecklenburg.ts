import { previewP8 } from '../../review/p8-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p8-mecklenburg',
  title: { name: 'Mecklenburgische P 8 · 251', kind: 'Abnahme · 2’2’ T 21,5' },
  build: () =>
    locoComparison('P 8', [previewP8('mecklenburg')], 42, 30.5175, 22),
};
