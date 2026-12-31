import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { wagonClasses } from '../../simulation/wagon-classes';
import { ITV } from '../../shared/itv-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { sax322Wagon } from '../../review/sax447';
import { saxonTankPreview } from '../../review/saxon-tanks';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
const tankLabels = [
  'I TV · G2 · 502378 P · 502094 P',
  'I TV · 503639 P · 505088 P',
  'I TV · DEA 503318 P · Rositz 503438 P',
  'I TV · Insp. Kfw. 504616 P · Jacques Paucker 504313 P',
];
export const level: TestLevel = tankLevel(0);
export function levels() {
  return [tankLevel(1), tankLevel(2), tankLevel(3)];
}
function tankLevel(pair: number): TestLevel {
  return {
    id: ['saxp', 'saxp2', 'saxp3', 'saxp4'][pair],
    title: {
      name: 'Sächsische Privatkesselwagen',
      kind: tankLabels[pair],
    },
    build: () => {
      const s = scene(
        [
          locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', ITV.serial),
          wagonVehicle(
            wagonClasses.find((w) => w.key === 'pwg')!,
            { id: 'pwg-1', number: 'Pwg 4012', owner: 'K.P.E.V.' },
          ),
          ...tankCars(pair),
        ],
        pair ? 'Privatkesselwagen · Sachsen' : 'Spirituswagen · Sachsen',
        'sachsen',
      );
      delete s.network.edges.probe.shuntOnly;
      s.consists[0].movementMode = 'train';
      return s;
    },
  };
}

function tankCars(pair: number) {
  const start = pair * 2;
  return [
    sax322Wagon(true, 'crates'),
    sax322Wagon(false, 'empty'),
    saxonTankPreview(start),
    { ...saxonTankPreview(start + 1), facing: -1 as const },
  ];
}
