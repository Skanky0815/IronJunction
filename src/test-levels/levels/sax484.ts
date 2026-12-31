import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { sax447Wagon, sax484Wagon } from '../../review/sax447';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'sax484',
  title: {
    name: 'Sächsische Kokswagen',
    kind: 'I TV · Lfd. Nr. 484 und 447 im Vergleich',
  },
  build: () =>
    scene(
      [
        locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
        sax447Wagon(false, 'coal'),
        { ...sax484Wagon(true), facing: 1 as const },
        sax484Wagon(false, 'coke'),
        { ...sax484Wagon(true, 'half', 1), facing: -1 as const },
        sax484Wagon(false, 'empty', 1),
        { ...sax447Wagon(true), facing: -1 as const },
      ],
      'Kokswagen · 484 und O2',
      'sachsen',
    ),
};
