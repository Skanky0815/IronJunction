import type { TestLevel } from '../kit';
import { sawmillStock } from '../kit-sawmill-stock';

export const level: TestLevel = {
  id: 'saegewerk-lager-gemischt',
  title: { name: 'Sägewerkslager', kind: 'Wenig Rundholz, viel Schnittholz' },
  build: () => sawmillStock(0.25, 0.75),
};
