import { saxonN } from '../../shared/saxon-n';
import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { saxNWagon } from '../../review/saxon-n';
import { sax322Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'saxn',
  title: {
    name: 'Sächsische Wärmeschutzwagen',
    kind: 'I TV · 600623 P und HAFLAG 600704 P',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax322Wagon(true, 'crates'),
        { ...saxNWagon(saxonN[0]), facing: 1 as const },
        { ...saxNWagon(saxonN[1]), facing: -1 as const },
      ],
      'Sächsische Privatwagen',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
