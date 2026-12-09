import type { TestLevel } from '../kit';
import { industryStock } from '../kit-industry-stock';

export const level: TestLevel = {
  id: 'gueterschuppen-lager-mittel',
  title: { name: 'Güterschuppenlager', kind: 'Halb voll' },
  build: () => industryStock('goodsShed', 0.5),
};
