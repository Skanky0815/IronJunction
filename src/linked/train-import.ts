import type { LinkedCargo, LinkedTrain } from '../shared/linked-types';
import type {
  Consist,
  GameState,
  Portal,
  TransportOrder,
} from '../shared/types';
import { NEIGHBOURS } from '../levels/network/rail-network';
import { emit } from '../simulation/engine';
import { addDemand } from '../simulation/economy-demand';
import { EPSILON, freeCapacity } from '../simulation/economy-state';
import {
  createTransport,
  updateTransports,
} from '../simulation/economy-transport';
import {
  createWagonOrder,
  syncCargoVehicle,
} from '../simulation/economy-wagons';
import { activeIndustries } from '../simulation/industries';
import { inboundRun } from '../simulation/line-run';
import { driveOffstage } from '../simulation/line-supplies';
import { linkedArrivals } from '../simulation/linked-trip';
import { requireNeighbourPortal } from '../simulation/neighbour-connection';
import { offstageAt } from '../simulation/portals';
import { directionOf, announce } from '../simulation/transfer-depart';
import { trainLabel } from '../simulation/train-numbers';
import { virtualLength } from '../simulation/virtual-line';
import { lineOfPortal } from '../simulation/virtual-line-dispatch';
import { cargoSpec } from '../simulation/wagon-classes';
import { localId } from './vehicle-ids';
import { trade } from './trade';

const ARRIVED = { accepted: true, ready: false, departing: false, wait: '' };
const SETTLED = {
  key: '',
  crewCost: 0,
  acceptViolations: false,
  settled: true,
};

function consignee(s: GameState, cargo: LinkedCargo) {
  return activeIndustries(s)
    .filter(
      (i) =>
        !i.external &&
        i.stores.some(
          (x) => x.commodity === cargo.commodity && x.role === 'input',
        ),
    )
    .sort(
      (a, b) =>
        freeCapacity(s, b.id, cargo.commodity) -
        freeCapacity(s, a.id, cargo.commodity),
    )[0];
}

export function cargoIssue(s: GameState, train: LinkedTrain) {
  for (const cargo of train.cargo) {
    if (!consignee(s, cargo))
      return `Keine Entladestelle für ${cargo.commodity}.`;
    const wagon = train.vehicles.find((v) => v.id === cargo.vehicleId)!;
    const limit = cargoSpec(wagon.model, cargo.commodity)?.amount ?? 0;
    if (cargo.amount > Math.min(limit, wagon.capacity) + EPSILON)
      return `${wagon.number} kann hier nicht mit ${cargo.commodity} entladen werden.`;
  }
  return null;
}

function openTransport(s: GameState, partner: string, cargo: LinkedCargo) {
  return s.economy.transports.find(
    (t) =>
      t.from === partner &&
      t.commodity === cargo.commodity &&
      !t.cancelled &&
      t.amount - t.assigned >= cargo.amount - EPSILON,
  );
}

function newTransport(
  s: GameState,
  partner: string,
  cargo: LinkedCargo,
): TransportOrder {
  const site = consignee(s, cargo);
  if (!site) throw Error(`Keine Entladestelle für ${cargo.commodity}.`);
  const demand = addDemand(
    s,
    site.id,
    cargo.commodity,
    'receive',
    cargo.amount,
  );
  return createTransport(s, demand, partner, cargo.amount);
}

function importCargo(
  s: GameState,
  partner: string,
  station: string,
  cargo: LinkedCargo,
) {
  const vehicle = s.vehicles[localId(cargo.vehicleId, station)];
  const transport =
    openTransport(s, partner, cargo) ?? newTransport(s, partner, cargo);
  const order = createWagonOrder(s, vehicle, transport, cargo.amount);
  transport.loaded += cargo.amount;
  vehicle.load = cargo.amount;
  syncCargoVehicle(vehicle, order, s);
  trade(s, cargo.commodity, cargo.amount);
}

function addVehicles(s: GameState, train: LinkedTrain, station: string) {
  return train.vehicles.map((vehicle) => {
    const id = localId(vehicle.id, station);
    if (s.vehicles[id]) throw Error(`Fahrzeug ${id} ist schon vorhanden.`);
    s.vehicles[id] = { ...structuredClone(vehicle), id };
    return id;
  });
}

function addConsist(
  s: GameState,
  train: LinkedTrain,
  vehicleIds: string[],
  portal: Portal,
) {
  const length = train.vehicles.reduce((sum, v) => sum + v.length, 0);
  const c: Consist = {
    id: `c${s.nextId++}`,
    vehicleIds,
    ...offstageAt(portal, length),
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    movementMode: 'train',
    status: 'Wartet auf Einfahrt',
    train: { ...train.train },
  };
  s.consists.push(c);
  return c;
}

function addTrip(s: GameState, c: Consist, partner: string, portal: Portal) {
  s.transfers.trips.push({
    link: { ...ARRIVED, arrivals: linkedArrivals(s, partner) },
    formation: { ...SETTLED, brakemen: [] },
    id: `ankunft-${c.id}`,
    consistId: c.id,
    locomotiveId: c.vehicleIds.find(
      (id) => s.vehicles[id].kind === 'locomotive',
    )!,
    neighbourId: partner,
    portalId: portal.id,
    direction: directionOf(s, portal.id) === 'east' ? 'west' : 'east',
    train: c.train!,
    phase: 'returning',
    offered: false,
    orderedAt: s.time,
    departedAt: null,
    arrivedAt: null,
    returnAt: s.time,
    waitReason: '',
  });
}

export function importTrain(
  s: GameState,
  train: LinkedTrain,
  station: string,
  partner: string,
) {
  const portal = requireNeighbourPortal(s.network, partner, 'inbound');
  const ids = addVehicles(s, train, station);
  const c = addConsist(s, train, ids, portal);
  for (const cargo of train.cargo) importCargo(s, partner, station, cargo);
  updateTransports(s);
  announce(s, c.train!, Math.round(s.time));
  addTrip(s, c, partner, portal);
  const origin = `aus ${NEIGHBOURS[partner].name}`;
  driveOffstage(s, c, inboundRun(s, c, portal.id), origin);
  lineOfPortal(s, portal.id).trains.push({
    consistId: c.id,
    direction: 'inbound',
    position: virtualLength(s, portal.lineId),
    speed: 0,
  });
  emit(
    s,
    `${trainLabel(train.train)} ${origin} steht vor der Einfahrt.`,
    'success',
  );
}
