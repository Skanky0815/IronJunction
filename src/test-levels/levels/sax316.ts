import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { sax316Wagon, sax349Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'sax316',
  title: {
    name: 'Sächsische gedeckte Wagen',
    kind: 'I TV · Lfd. Nr. 316 und 349',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax349Wagon(false, 'crates'),
        { ...sax316Wagon(true), facing: 1 as const },
        sax316Wagon(false, 'grain'),
        { ...sax316Wagon(true, 'empty', 1), facing: -1 as const },
        { ...sax349Wagon(true, 'grain'), facing: -1 as const },
      ],
      'Sächsische G3 · Nr. 316',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
