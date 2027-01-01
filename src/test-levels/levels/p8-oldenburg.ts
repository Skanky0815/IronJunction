import { previewP8 } from '../../review/p8-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p8-oldenburg',
  title: {
    name: 'Oldenburgische P 8 · 290',
    kind: 'Abnahme · 1922 · 2’2’ T 21,5',
  },
  build: () => locoComparison('P 8', [previewP8('oldenburg')], 42, 30.5175, 22),
};
