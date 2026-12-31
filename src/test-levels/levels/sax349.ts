import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { sax349Wagon, sax484Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'sax349',
  title: {
    name: 'Sächsische gedeckte Wagen',
    kind: 'I TV · Lfd. Nr. 349 und 484',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax484Wagon(false, 'coke'),
        { ...sax349Wagon(true), facing: 1 as const },
        sax349Wagon(false, 'grain'),
        { ...sax349Wagon(true, 'empty', 1), facing: -1 as const },
        { ...sax484Wagon(true, 'half'), facing: -1 as const },
      ],
      'Sächsische 10-t-Wagen',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
