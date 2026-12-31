import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { wagonClasses } from '../../simulation/wagon-classes';
import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { sax447Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'sax447',
  title: {
    name: 'Sächsische O2',
    kind: 'I TV · Lfd. Nr. 447 mit und ohne Bremsersitz',
  },
  build: () => {
    const s = scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        wagonVehicle(
          wagonClasses.find((w) => w.key === 'pwg')!,
          { id: 'pwg-1', number: 'Pwg 4012', owner: 'K.P.E.V.' },
        ),
        { ...sax447Wagon(true), facing: 1 as const },
        sax447Wagon(false, 'coal'),
        sax447Wagon(false, 'empty', 1),
        sax447Wagon(false, 'coal', 2),
        sax447Wagon(false, 'half', 3),
        { ...sax447Wagon(true, 'half', 1), facing: -1 as const },
      ],
      'Sächsische O2 · Kohlezug',
      'sachsen',
    );
    delete s.network.edges.probe.shuntOnly;
    s.consists[0].movementMode = 'train';
    return s;
  },
};
