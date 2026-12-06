import { trainBrakemenState } from '../kit-brakemen';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'zug-bremser',
  title: {
    name: 'Testebene',
    kind: 'Zugfahrt · Bremserhäuser und offene Bühne',
  },
  build: trainBrakemenState,
};
