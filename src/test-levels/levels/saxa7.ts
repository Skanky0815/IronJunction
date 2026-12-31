import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { saxA7Wagon } from '../../review/saxon-a7';
import { sax322Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'saxa7',
  title: {
    name: 'Sächsische Klappdeckelwagen',
    kind: 'I TV · Km 26971 und 36978',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax322Wagon(true, 'crates'),
        { ...saxA7Wagon('26971'), facing: 1 as const },
        { ...saxA7Wagon('36978', 15), facing: -1 as const },
      ],
      'Sächsische Km',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
