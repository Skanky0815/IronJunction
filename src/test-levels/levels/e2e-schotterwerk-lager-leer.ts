import type { TestLevel } from '../kit';
import { industryStock } from '../kit-industry-stock';

export const level: TestLevel = {
  id: 'e2e-schotterwerk-lager-leer',
  title: { name: 'Schotterwerkslager', kind: 'E2E · Leer' },
  build: () => industryStock('mine', 0),
};
