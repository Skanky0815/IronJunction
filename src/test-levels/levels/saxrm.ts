import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { rmWagon } from '../saxon-wagon';
import { sax322Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'saxrm',
  title: {
    name: 'Sächsische Rungenwagen',
    kind: 'I TV · Rm 47072 und 56298',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax322Wagon(true, 'crates'),
        sax322Wagon(false, 'grain'),
        rmWagon(true),
        { ...rmWagon(false, 'logs'), facing: -1 as const },
      ],
      'Sächsische Rm',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
