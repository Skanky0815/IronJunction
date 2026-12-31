import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { sax416Wagon, sax316Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'sax416',
  title: {
    name: 'Sächsische offene Wagen',
    kind: 'I TV · Lfd. Nr. 416 und 316',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax316Wagon(false, 'crates'),
        { ...sax416Wagon(true), facing: 1 as const },
        sax416Wagon(false, 'coal'),
        sax416Wagon(false, 'empty', 1),
        { ...sax416Wagon(true, 'half', 1), facing: -1 as const },
        { ...sax316Wagon(true, 'grain'), facing: -1 as const },
      ],
      'Sächsische O3 · Nr. 416',
      'sachsen',
    );

    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
