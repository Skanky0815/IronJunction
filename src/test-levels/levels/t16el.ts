import { previewCity } from '../../review/city-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 't16el-vergleich',
  title: { name: 'Elsaß-Lothringische T 16 · 8105', kind: 'Abnahme' },
  build: () => locoComparison('T 16', [previewCity('t16el')], 36, 18, 15),
};
