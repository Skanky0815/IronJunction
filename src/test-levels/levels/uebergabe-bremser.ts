import { freightBrakemanState } from '../kit-freight';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'uebergabe-bremser',
  title: { name: 'Testebene', kind: 'Übergabe · Omk mit offener Bremserbühne' },
  build: freightBrakemanState,
};
