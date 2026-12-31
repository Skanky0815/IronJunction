import { feldVehicle } from '../../review/beer-vehicle';
import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { earlyGmWagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'saxbeer',
  title: {
    name: 'Feldschlößchen Dresden',
    kind: 'I TV · Gm und Bierwagen 7249',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),

        earlyGmWagon(true, 'crates'),
        { ...earlyGmWagon(false, 'grain'), facing: -1 as const },
        feldVehicle(),
      ],
      'Dresdner Bierzug',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
