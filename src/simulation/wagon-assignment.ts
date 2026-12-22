import { commodityName } from '../shared/commodity-name';
import type {
  Consist,
  GameState,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import {
  idleWagon,
  wagonAllowed,
  scriptedWagonAssignment,
  unassigned,
} from './economy-assign';
import { EPSILON } from './economy-state';
import { finished, updateTransports } from './economy-transport';
import { createWagonOrder, syncCargoVehicle } from './economy-wagons';
import { emit } from './engine-events';
import { industry, industrySite } from './industries';
import { cargoSpec } from './wagon-classes';

export function canAssignTransport(s: GameState, t: TransportOrder) {
  const source = industry(t.from, s);
  const site = industrySite(t.from, t.commodity, s);
  return (
    !scriptedWagonAssignment(s) &&
    !finished(t) &&
    unassigned(t) > EPSILON &&
    !source.external &&
    !!site &&
    !!s.network.edges[site] &&
    (!source.loadingFacility ||
      source.loadingFacility.operations.includes('load'))
  );
}

function capacityFor(s: GameState, t: TransportOrder, v: Vehicle, c?: Consist) {
  if (!idleWagon(s, v, c) || v.orderId || !wagonAllowed(s, t, v)) return 0;
  return Math.min(cargoSpec(v.model, t.commodity)?.amount ?? 0, v.capacity);
}

export function assignableWagons(s: GameState, t: TransportOrder) {
  if (!canAssignTransport(s, t)) return [];
  return s.consists
    .flatMap((c) =>
      c.vehicleIds.flatMap((id) => {
        const vehicle = s.vehicles[id];
        const capacity = capacityFor(s, t, vehicle, c);
        return capacity > EPSILON ? [{ vehicle, consist: c, capacity }] : [];
      }),
    )
    .sort((a, b) => a.vehicle.number.localeCompare(b.vehicle.number, 'de'));
}

export function assignTransportWagon(
  s: GameState,
  transportId: string,
  vehicleId: string,
  amount: number,
) {
  const t = s.economy.transports.find((other) => other.id === transportId);
  if (!t || !canAssignTransport(s, t))
    throw Error('Für diesen Transport ist keine Wagenzuweisung offen.');
  const wagon = s.vehicles[vehicleId];
  const c = s.consists.find((other) => other.vehicleIds.includes(vehicleId));
  const capacity = wagon ? capacityFor(s, t, wagon, c) : 0;
  if (capacity <= EPSILON)
    throw Error(
      'Der Wagen ist gebunden, nicht vor Ort oder für die Ware ungeeignet.',
    );
  if (
    !Number.isFinite(amount) ||
    amount <= EPSILON ||
    amount > Math.min(capacity, unassigned(t))
  )
    throw Error(
      'Die Menge muss in den Wagen und in die offene Transportmenge passen.',
    );
  syncCargoVehicle(wagon, createWagonOrder(s, wagon, t, amount), s);
  delete s.transfers.wagonDestinations[vehicleId];
  updateTransports(s);
  reportAssignment(s, wagon, t, amount);
}

function reportAssignment(
  s: GameState,
  wagon: Vehicle,
  t: TransportOrder,
  amount: number,
) {
  emit(
    s,
    `${wagon.number} für ${amount.toLocaleString('de-DE')} t ${commodityName(t.commodity)} zugewiesen.`,
    'success',
  );
}
