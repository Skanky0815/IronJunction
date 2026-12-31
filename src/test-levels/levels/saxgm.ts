import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { saxGmWagon, sax322Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'saxgm',
  title: {
    name: 'Sächsische gedeckte Wagen',
    kind: 'I TV · Gm 18417 und 70208',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax322Wagon(true, 'crates'),
        sax322Wagon(false, 'grain'),
        saxGmWagon(false, 'crates'),
        { ...saxGmWagon(true, 'grain'), facing: -1 as const },
      ],
      'Sächsische Gm',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
