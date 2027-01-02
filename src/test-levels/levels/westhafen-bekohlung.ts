import { supplyCapacity } from '../../simulation/locomotive-classes';
import { startRegion } from '../../simulation/region-start';
import { coalCraneSites } from '../../simulation/coal-sites';
import type { TestLevel } from '../kit';

function build() {
  const s = startRegion('westhafen', false);
  const v = s.vehicles['hafen-t16'];
  const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  const [site] = coalCraneSites(s.network);
  c.path = [{ edgeId: site.edgeId, direction: 1 }];
  c.head = site.distance - 15;
  v.fuel = supplyCapacity(v).fuel - 200;
  return s;
}

export const level: TestLevel = {
  id: 'westhafen-bekohlung',
  title: { name: 'Westhafen', kind: 'T 16.1 vor der Bekohlung' },
  build,
};
