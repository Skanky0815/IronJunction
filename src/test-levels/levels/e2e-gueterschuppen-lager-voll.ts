import type { TestLevel } from '../kit';
import { industryStock } from '../kit-industry-stock';

export const level: TestLevel = {
  id: 'e2e-gueterschuppen-lager-voll',
  title: { name: 'Güterschuppenlager', kind: 'E2E · Voll' },
  build: () => industryStock('goodsShed', 1),
};
