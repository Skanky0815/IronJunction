import type { TestLevel } from '../kit';
import { sawmillStock } from '../kit-sawmill-stock';

export const level: TestLevel = {
  id: 'saegewerk-lager-voll',
  title: { name: 'Sägewerkslager', kind: 'Beide Lager voll' },
  build: () => sawmillStock(1, 1),
};
