import { wagonClasses } from '../../simulation/wagon-classes';
import {
  delivered,
  fleetVehicles,
  siding,
  SIDING,
  withLocalOrders,
} from '../kit-vehicles-b';
import { falkenriedFleet, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';

const FLEET = ['lok-01', 'wagen-04', 'wagen-05', 'wagen-06'];

function build() {
  const fleet = falkenriedFleet();
  fleet['wagen-04'].facing = 1;
  fleet['wagen-05'].facing = 1;
  fleet['wagen-06'].facing = -1;
  const s = levelState(siding(300), fleetVehicles(fleet, FLEET), []);
  const pwpost = wagonClasses.find((c) => c.key === 'pwpost')!;
  const [id] = delivered(s, [pwpost.model]);
  s.vehicles[id].facing = -1;
  const train = ['lok-01', id, ...FLEET.slice(1)];
  s.consists = [parked('c3', train, SIDING, 190, 'Bereit')];
  return withLocalOrders(s);
}

export const level: TestLevel = {
  id: 'pwpost',
  title: { name: 'Testebene', kind: 'T 3 mit PwPost und G-Wagen' },
  build,
};
