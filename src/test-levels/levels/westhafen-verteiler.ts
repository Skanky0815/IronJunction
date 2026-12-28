import {
  createTransport,
  updateTransports,
} from '../../simulation/economy-transport';
import { addDemand } from '../../simulation/economy-demand';
import { storeState } from '../../simulation/economy-state';
import {
  createWagonOrder,
  syncCargoVehicle,
} from '../../simulation/economy-wagons';
import { startStation } from '../../simulation/district';
import { dispatchLocalLoads } from '../../simulation/local-delivery';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { OWN_FLEET } from '../../simulation/prices';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import type {
  Commodity,
  GameState,
  StopMarker,
  IndustryId,
} from '../../shared/types';
import { parked, type TestLevel } from '../kit';

type Load = {
  key: string;
  from: IndustryId;
  to: IndustryId;
  commodity: Commodity;
  amount: number;
  brakeCab?: boolean;
};

const HEAD = 260;
const LINE_MODEL = 'Preußische G 12.1';
const HOME = { edgeId: 'shed', distance: 40 };
const YARD_TRACKS = ['g1', 'g2', 'g3', 'g5', 'g6'];
const REPLACED = ['goods', 'offene'];

const coal = (to: IndustryId, amount = 15, brakeCab = false): Load => ({
  key: 'omk',
  from: 'k2',
  to,
  commodity: 'Kohle',
  amount,
  brakeCab,
});
const fish: Load = {
  key: 'nm',
  from: 'k1',
  to: 'g4',
  commodity: 'Seefisch',
  amount: 15,
  brakeCab: true,
};
const timber: Load = {
  key: 'smlru',
  from: 'f1',
  to: 'g4',
  commodity: 'Schnittholz',
  amount: 14,
};
const potatoes: Load = {
  key: 'g',
  from: 'f2',
  to: 'g4',
  commodity: 'Kartoffeln',
  amount: 12,
};
const parcels: Load = {
  key: 'g',
  from: 'l1',
  to: 'g4',
  commodity: 'Stückgut',
  amount: 10,
  brakeCab: true,
};

const TRAIN: Load[] = [
  coal('falkenried', 15, true),
  fish,
  coal('g4'),
  coal('falkenried'),
  coal('falkenried', 15, true),
  timber,
  potatoes,
  coal('bw', 12),
  coal('g4'),
  coal('falkenried', 15, true),
  parcels,
  coal('g4'),
  timber,
  fish,
  potatoes,
];

function transportFor(s: GameState, load: Load) {
  const { from, to, commodity } = load;
  const open = s.economy.transports.find(
    (t) => t.from === from && t.to === to && t.commodity === commodity,
  );
  if (open) return open;
  const amount = TRAIN.filter(
    (x) => x.from === from && x.to === to && x.commodity === commodity,
  ).reduce((sum, x) => sum + x.amount, 0);
  addDemand(s, to, commodity, 'receive', amount);
  return createTransport(s, s.economy.demands.at(-1)!, from, amount);
}

function addWagon(s: GameState, key: string, number: number, brakeCab = false) {
  const spec = wagonClasses.find((w) => w.key === key)!;
  const vehicle = wagonVehicle(
    spec,
    {
      id: `verteiler-${number}`,
      number: `${spec.mark} ${number}`,
      owner: OWN_FLEET,
    },
    { livery: 'standard', weathering: 0, brakeCab },
  );
  s.vehicles[vehicle.id] = vehicle;
  return vehicle;
}

function loadedWagon(s: GameState, load: Load, number: number) {
  const v = addWagon(s, load.key, number, load.brakeCab);
  const t = transportFor(s, load);
  const order = createWagonOrder(s, v, t, load.amount);
  order.phase = 'ready';
  order.remaining = 0;
  v.load = load.amount;
  t.loaded += load.amount;
  storeState(s, load.from, load.commodity)!.produced += load.amount;
  syncCargoVehicle(v, order, s);
  return v.id;
}

function removeTrains(s: GameState) {
  const removed = s.consists.filter((c) => REPLACED.includes(c.id));
  for (const id of removed.flatMap((c) => c.vehicleIds)) delete s.vehicles[id];
  s.orders = s.orders.filter((o) => o.vehicleId in s.vehicles);
  s.consists = s.consists.filter((c) => !removed.includes(c));
  s.scheduledRuns = s.scheduledRuns?.filter(
    (run) => !REPLACED.includes(run.consistId),
  );
}

function clearOrders(s: GameState) {
  for (const o of s.orders) syncCargoVehicle(s.vehicles[o.vehicleId], null);
  s.orders = [];
  s.economy.demands = [];
  s.economy.transports = [];
}

function addLineEngine(s: GameState) {
  const spec = locomotiveClass(LINE_MODEL)!;
  const engine = locomotiveVehicle(spec, 'streckenlok', spec.number);
  s.vehicles[engine.id] = engine;
  s.consists.push(
    parked(engine.id, [engine.id], HOME.edgeId, HOME.distance, 'Bereit im Bw'),
  );
  s.transfers.lineEngines = {
    engines: [{ locomotiveId: engine.id, home: HOME }],
    jobs: [],
  };
}

function yardHalt(edgeId: string): StopMarker {
  return {
    id: `H-${edgeId}`,
    kind: 'stop',
    name: `Halt ${edgeId.toUpperCase()}`,
    board: false,
    platform: false,
    position: { edgeId, distance: 60, direction: -1 },
  };
}

function openYard(s: GameState) {
  s.network = {
    ...s.network,
    stations: s.network.stations!.map((station) => ({
      ...station,
      freightTrackIds: YARD_TRACKS,
    })),
    stopMarkers: [...s.network.stopMarkers, ...YARD_TRACKS.map(yardHalt)],
  };
}

function build() {
  const s = startStation('westhafen');
  removeTrains(s);
  clearOrders(s);
  openYard(s);
  const van = addWagon(s, 'pwg', 60300);
  const wagons = TRAIN.map((load, i) => loadedWagon(s, load, 60301 + i));
  dispatchLocalLoads(s);
  updateTransports(s);
  const engine = s.consists.find((c) => c.id === 'hafenlok')!;
  engine.vehicleIds = [van.id, ...wagons, ...engine.vehicleIds];
  engine.path = [{ edgeId: 'g1', direction: 1 }];
  engine.head = HEAD;
  addLineEngine(s);
  return s;
}

export const level: TestLevel = {
  id: 'westhafen-verteiler',
  title: { name: 'Westhafen', kind: 'Verteiler · 15 Wagen sortieren' },
  build,
};
