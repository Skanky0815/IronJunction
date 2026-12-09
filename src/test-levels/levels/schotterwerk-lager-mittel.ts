import type { TestLevel } from '../kit';
import { industryStock } from '../kit-industry-stock';

export const level: TestLevel = {
  id: 'schotterwerk-lager-mittel',
  title: { name: 'Schotterwerkslager', kind: 'Halb voll' },
  build: () => industryStock('mine', 0.5),
};
