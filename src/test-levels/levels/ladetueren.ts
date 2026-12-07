import { cargoDoorState } from '../kit-cargo-doors';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'ladetueren',
  title: {
    name: 'Testebene',
    kind: 'Ladeseite · G10 und Omk in beiden Orientierungen',
  },
  build: cargoDoorState,
};
