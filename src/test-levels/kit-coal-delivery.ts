import { LOADING_START } from './loading-world';
import { startCargo, tickCargo } from '../simulation/cargo';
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

function deliveryNetwork() {
  const network = falkenriedSiding('coal', 'Prellbock Kohlegleis');
  const shed = falkenriedSiding('shed', 'Prellbock Lokschuppen');
  network.isolatedDepot = shed.isolatedDepot;
  network.isolatedFacilities = {
    objects: [],
    ...network.isolatedFacilities,
    cranes: shed.isolatedFacilities?.cranes,
  };
  Object.assign(network.edges, shed.edges);
  Object.assign(network.nodes, shed.nodes);
  return network;
}
export function coalDeliveryState(facing: 1 | -1 = 1) {
  const network = deliveryNetwork();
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
  s.time = LOADING_START;
  s.economy.transports.sort(
    (a, b) => Number(b.to === 'bw') - Number(a.to === 'bw'),
  );
  loadAtNeighbour(s, v);
  startCargo(
    s,
    s.consists.find((x) => x.id === c.id)!,
  );
  tickCargo(s, 6);
  return s;
}
