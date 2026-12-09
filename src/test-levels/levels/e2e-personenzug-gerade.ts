import { passengerLevel } from '../kit-coaches';
import { siding, SIDING } from '../kit-vehicles-b';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'e2e-personenzug-gerade',
  title: { name: 'Testebene', kind: 'T 11 mit Pw3 und Abteilwagen' },
  build: () => passengerLevel(siding(300), SIDING, () => 190),
};
