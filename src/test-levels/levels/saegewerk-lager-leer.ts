import type { TestLevel } from '../kit';
import { sawmillStock } from '../kit-sawmill-stock';

export const level: TestLevel = {
  id: 'saegewerk-lager-leer',
  title: { name: 'Sägewerkslager', kind: 'Beide Lager leer' },
  build: () => sawmillStock(0, 0),
};
