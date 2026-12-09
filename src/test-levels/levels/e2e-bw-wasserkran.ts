import { t3BeforeWaterCrane } from '../kit-facilities';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-bw-wasserkran',
  title: { name: 'Testebene', kind: 'T 3 vor dem Bw-Wasserkran' },
  build: t3BeforeWaterCrane,
};
