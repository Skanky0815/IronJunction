import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { saxA10Wagon } from '../../review/saxon-a10';
import { sax322Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'saxa10',
  title: {
    name: 'Sächsische Hochbordwagen',
    kind: 'I TV · Ommk(u) 47673 und 48083',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax322Wagon(true, 'crates'),
        { ...saxA10Wagon('47673'), facing: 1 as const },
        { ...saxA10Wagon('48083', 20), facing: -1 as const },
      ],
      'Sächsische Ommk(u)',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
