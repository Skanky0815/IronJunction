import { locomotiveClass } from '../../simulation/locomotive-classes';
import {
  serviceLines,
  serviceLocomotive,
} from '../../simulation/train-services';
import type { Vehicle } from '../../shared/types';
import { throughFleet, throughTrains } from '../../simulation/through-fleet';
import {
  curvedSiding,
  levelState,
  parked,
  falkenriedFleet,
  type TestLevel,
} from '../kit';
function locomotive(): Vehicle {
  const c = locomotiveClass('Bayerische S 3/6')!;
  return serviceLocomotive(falkenriedFleet(), serviceLines.rapid, {
    id: 's36-3673',
    model: c.model,
    number: c.number,
  });
}
function build() {
  const vehicles = [
    locomotive(),
    ...Object.values(throughFleet(throughTrains.rapid)),
  ];
  const run = 130;
  const train = parked(
    's36',
    vehicles.map((v) => v.id),
    'bogen',
    run + 48,
    'Schnellzug · S 3/6',
  );
  const network = curvedSiding(run, Math.PI / 4);
  delete network.edges.bogen.shuntOnly;
  train.movementMode = 'train';
  train.train = { category: 'S', number: 11 };
  const s = levelState(network, vehicles, [train]);
  s.paused = true;
  return s;
}
export const level: TestLevel = {
  id: 'e2e-s36-schnellzug',
  title: { name: 'Testebene', kind: 'S 3/6 · Schnellzug' },
  build,
};
