import { countryLane } from '../country-lanes';
import type { VillageSite } from '../scenery';

const east = -Math.PI / 2;

export const signalGarden: VillageSite[] = [
  ['garden', 164, -11.2, east],
  ['fence', 164, -13, -east],
  ['fence', 164, -11, -east],
  ['fence', 164, -9.2, -east],
  ['pump', 175.5, -13.6, 0],
  ['bench', 169, -7, 0],
];

export const signalPaths = [
  ...countryLane(
    1.7,
    [186, -21.2],
    [186, -16.6],
    [185.7, -10],
    [185.7, -5.7],
    [185, -4.7],
    [184, -4.7],
  ),
  ...countryLane(
    1.2,
    [184, -4.7],
    [182.1, -4.7],
    [176, -5.1],
    [175.4, -6],
    [175.4, -11.2],
    [175.4, -13.3],
  ),
  ...countryLane(1.1, [174, -11.2], [175.5, -11.2]),
  ...countryLane(1.25, [182.1, -4.7], [182.1, -6.7]),
];
