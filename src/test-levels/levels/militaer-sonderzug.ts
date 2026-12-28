import { throughFleet, throughTrains } from '../../simulation/through-fleet';
import {
  serviceLines,
  serviceLocomotive,
} from '../../simulation/train-services';
import { curvedSiding, falkenriedFleet, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';
function build() {
  const locomotive = serviceLocomotive(falkenriedFleet(), serviceLines.special);
  const vehicles = [
    locomotive,
    ...Object.values(throughFleet(throughTrains.special)),
  ];
  const length = vehicles.reduce((sum, v) => sum + v.length, 0);
  return levelState(curvedSiding(200, Math.PI / 3), vehicles, [
    parked(
      'sonderzug',
      vehicles.map((v) => v.id),
      'bogen',
      Math.round(length + 140),
      'Militärsonderzug · G 10, Pw3, C3, C3, ABC4, WL6ü, 2 Gnfwl, G, 3 Sml',
    ),
  ]);
}

export const level: TestLevel = {
  id: 'militaer-sonderzug',
  title: { name: 'Testebene', kind: 'Militärsonderzug' },
  build,
};
