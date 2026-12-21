import { countryLane } from '../country-lanes';
import type { Farmland, VillageSite } from '../scenery';

export const farmsteads = [
  [34, -81],
  [94, -94],
];

export const village: VillageSite[] = [
  ['church', 72, -55, 0],
  ['pond', 94, -50, 0],
  ['bench', 92, -44, 0],
  ['croft', 91, -34, 0],
  ['milk', 100, -29, 0],
  ['inn', 48, -34, 0],
  ['single-rear', 33, -35, 0.12],
  ['grocer', 112, -34, 0],
  ['pump', 71, -76, 0],
  ['bench', 61, -40, Math.PI],
  ['bench', 81, -37, -Math.PI / 2],
  ['advert', 59, -29, 0],
  ['farm', 65, -73, 0],
  ['barn', 65, -86, Math.PI],
  ['shed', 74, -72, 0],
  ['milk', 59, -78, 0],
  ['garden', 66, -92, Math.PI],
  ['garden', 72, -92, Math.PI],
  ['cottage', 108, -55, Math.PI / 2],
  ['laundry', 110, -64, 0],
  ['shed', 101, -59, -Math.PI / 2],
  ['bench', 56, -51, Math.PI / 2],
];

export const villageDrives: Farmland['drives'] = [
  [[56, -27, 57, -43, 80, -44, 83, -27], 0.017],
  [[39, -27, 39, -32, 56, -32, 56, -27], 0.016],
  [[103, -27, 104, -32, 120, -32, 120, -27], 0.016],
  ...countryLane(3, [33, -26], [33, -33]),
  ...countryLane(3, [91, -26], [91, -32]),
  ...countryLane(3.5, [60, -40], [54, -47], [54, -59], [53, -79], [53, -96]),
  ...countryLane(2.4, [75, -43], [75, -47]),
  ...countryLane(2.6, [54, -55], [59, -55]),
  ...countryLane(2.8, [78, -42], [93, -41], [104, -42], [104, -55]),
  ...countryLane(2.4, [104, -42], [104, -26]),
  ...countryLane(3.5, [53, -79], [67, -79], [76, -80]),
  ...countryLane(2.6, [65, -83], [65, -76]),
  ...countryLane(3.2, [53, -96], [34, -86]),
  ...countryLane(
    3.2,
    [53, -96],
    [60, -90],
    [78, -90],
    [79, -97],
    [94, -99],
    [110, -96],
    [111, -74],
    [126, -73],
  ),
  ...farmsteads.flatMap(([x, y]) => countryLane(4, [x, y - 5], [x, y + 15])),
];
