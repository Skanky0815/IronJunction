import type { TestLevel } from '../kit';
import { industryStock } from '../kit-industry-stock';

export const level: TestLevel = {
  id: 'e2e-gueterschuppen-lager-leer',
  title: { name: 'Güterschuppenlager', kind: 'E2E · Leer' },
  build: () => industryStock('goodsShed', 0),
};
