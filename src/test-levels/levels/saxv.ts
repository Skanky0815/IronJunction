import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { saxA8Wagon } from '../../review/saxon-a8';
import { sax322Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'saxv',
  title: {
    name: 'Sächsische Verschlagwagen',
    kind: 'I TV · Vemgz 7086 und 7087',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax322Wagon(true, 'crates'),
        { ...saxA8Wagon('7086'), facing: 1 as const },
        { ...saxA8Wagon('7087'), facing: -1 as const },
      ],
      'Sächsische Vemgz',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
