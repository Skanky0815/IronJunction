import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { saxA6Wagon } from '../../review/saxon-a6';
import { sax322Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'saxa6',
  title: {
    name: 'Sächsische Kohlenwagen',
    kind: 'I TV · Omk(u) 46954 und 46770',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax322Wagon(true, 'crates'),
        { ...saxA6Wagon('46954'), facing: 1 as const },
        { ...saxA6Wagon('46770', 15), facing: -1 as const },
      ],
      'Sächsische Omk(u)',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
