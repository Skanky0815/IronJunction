import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { sax322Wagon, sax316Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'sax322',
  title: {
    name: 'Sächsische gedeckte Wagen',
    kind: 'I TV · Lfd. Nr. 322 und 316',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax316Wagon(false, 'crates'),
        { ...sax322Wagon(true), facing: 1 as const },
        sax322Wagon(false, 'grain'),
        sax322Wagon(false, 'empty', 1),
        { ...sax322Wagon(true, 'empty', 1), facing: -1 as const },
        { ...sax316Wagon(true, 'grain'), facing: -1 as const },
      ],
      'Sächsische G2 · Nr. 322',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
