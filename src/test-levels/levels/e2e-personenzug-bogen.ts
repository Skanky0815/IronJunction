import {
  ARC_LENGTH,
  ARC_START,
  CURVE,
  curveTrack,
  passengerLevel,
} from '../kit-coaches';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-personenzug-bogen',
  title: { name: 'Testebene', kind: 'Personenzug im Gleisbogen' },
  build: () =>
    passengerLevel(
      curveTrack(),
      CURVE,
      (length) => ARC_START + (ARC_LENGTH + length) / 2,
    ),
};
