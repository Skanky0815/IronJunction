import { cargoDoorState } from '../kit-cargo-doors';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-ladetueren',
  title: {
    name: 'Testebene',
    kind: 'Ladeseite · G10 und Omk in beiden Orientierungen',
  },
  build: cargoDoorState,
};
