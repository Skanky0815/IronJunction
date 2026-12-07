import { applyCommand } from '../simulation/engine';
import { tickCargo } from '../simulation/cargo';
import { loadAtNeighbour } from '../simulation/economy-wagons';
import { coalDeliveryZone } from '../simulation/coal-sites';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { falkenriedSiding } from './kit-facilities';
import { levelState, parked } from './kit';

function coalWagon(facing: 1 | -1) {
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === 'omk')!,
    { id: 'kohlewagen', number: 'Omk · Ladeprobe', owner: 'Testebene' },
    { brakeCab: false, livery: 'standard', weathering: 0 },
  );
  v.facing = facing;
  return v;
}

export function coalDeliveryState(facing: 1 | -1 = 1) {
  const network = falkenriedSiding('coal', 'Prellbock Kohlegleis');
  const shed = falkenriedSiding('shed', 'Prellbock Lokschuppen');
  Object.assign(network.edges, shed.edges);
  Object.assign(network.nodes, shed.nodes);
  const v = coalWagon(facing);
  const zone = coalDeliveryZone(network);
  const c = parked(
    'c1',
    [v.id],
    'coal',
    (zone.low + zone.high + v.length) / 2,
    'Bereit',
  );
  const s = levelState(network, [v], [c]);
  s.economy.transports.sort(
    (a, b) => Number(b.to === 'bw') - Number(a.to === 'bw'),
  );
  loadAtNeighbour(s, v);
  applyCommand(s, { type: 'cargo', consistId: c.id });
  tickCargo(s, 6);
  return s;
}
