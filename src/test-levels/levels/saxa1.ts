import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { saxA1Wagon } from '../../review/saxon-a1';
import { sax322Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'saxa1',
  title: {
    name: 'Sächsische offene Güterwagen A1',
    kind: 'I TV · Omk 47771 und 47772',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax322Wagon(true, 'crates'),
        { ...saxA1Wagon(true), facing: 1 as const },
        { ...saxA1Wagon(false, 15), facing: -1 as const },
      ],
      'Sächsische Omk',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
