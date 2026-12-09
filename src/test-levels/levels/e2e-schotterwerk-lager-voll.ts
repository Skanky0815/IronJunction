import type { TestLevel } from '../kit';
import { industryStock } from '../kit-industry-stock';

export const level: TestLevel = {
  id: 'e2e-schotterwerk-lager-voll',
  title: { name: 'Schotterwerkslager', kind: 'E2E · Voll' },
  build: () => industryStock('mine', 1),
};
