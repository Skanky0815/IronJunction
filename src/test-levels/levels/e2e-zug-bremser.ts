import { trainBrakemenState } from '../kit-brakemen';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-zug-bremser',
  title: {
    name: 'Testebene',
    kind: 'Zugfahrt · Bremserhäuser und offene Bühne',
  },
  build: trainBrakemenState,
};
