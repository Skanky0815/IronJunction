import { advanceDistrictFreight } from './district-freight';
import { finishRelay } from './branch-transfer';
import { exitOrder } from './transfer-pushed';
import {
  answerOffer,
  exchange,
  entryPossible,
  type LinkedStation,
} from '../linked/station';
import { localId } from '../linked/vehicle-ids';
import { sameTrain } from '../linked/train-identity';
import type { LineTransfer, LineRequest } from '../shared/linked-types';
import type { RegionalFreight } from '../shared/regional-freight';
import type { Consist, GameState } from '../shared/types';
import { FIXED_DT, tick } from './engine';
import { dispatchCommand } from './engine-commands';
import { stock } from './economy-state';
import { transferFormation } from './transfer-formation';
import { lineStatus } from './line-blocks';
import { requireNeighbourPortal } from './neighbour-connection';

export type FreightRegion = {
  home: LinkedStation;
  port: LinkedStation;
  run: RegionalFreight;
  transfers: LineTransfer[];
};

const automatic = { automatic: true, prepared: false };
function consist(station: LinkedStation, run: RegionalFreight) {
  const id = localId(run.wagon, station.id);
  return station.state.consists.find((c) => c.vehicleIds.includes(id));
}

function order(r: FreightRegion) {
  const { run, port, home } = r;
  if (!run.requested) return;
  const from = run.requested === 'send' ? home : port;
  delete run.requested;
  const c = consist(from, run);
  if (!c) throw Error('Rungenwagen fehlt.');
  const ids = exitOrder(from.state, c, from.partner);
  if (ids && ids[0] !== c.vehicleIds[0])
    dispatchCommand(
      from.state,
      { type: 'reverse', consistId: c.id },
      automatic,
    );
  const formation = transferFormation(from.state, c, from.partner);
  if (formation.violations.length) throw Error(formation.violations[0].message);
  dispatchCommand(
    from.state,
    {
      type: 'departTransfer',
      consistId: c.id,
      neighbourId: from.partner,
      formation: { ...formation, acceptViolations: false },
    },
    automatic,
  );
  run.homeward = from === port;
  run.phase = 'offered';
  delete run.wait;
}

function offer(r: FreightRegion, q: Extract<LineRequest, { type: 'offer' }>) {
  if (r.transfers.some((t) => t.id === q.id)) return;
  if (!q.train.vehicles.some((v) => v.id === r.run.wagon))
    throw Error('Abweichender Wagen.');
  const load =
    q.train.cargo.find((c) => c.vehicleId === r.run.wagon)?.amount ?? 0;
  if (load !== (r.run.homeward ? 0 : r.run.amount))
    throw Error('Abweichende Fracht.');
  r.run.train = q.train.train.number;
  r.transfers.push({
    id: q.id,
    from: q.station,
    to: q.to,
    phase: 'offered',
    revision: 1,
    order: r.transfers.length + 1,
    train: q.train,
    arrivesAt: null,
  });
}

function depart(
  { home, run }: FreightRegion,
  t: LineTransfer,
  q: Extract<LineRequest, { type: 'depart' }>,
) {
  if (!sameTrain(t.train, q.train))
    throw Error('Zugbildung hat sich geändert.');
  t.phase = 'departed';
  t.train = q.train;
  t.arrivesAt = home.tick + Math.ceil(q.train.seconds / FIXED_DT);
  run.phase = 'transit';
  run.times[run.homeward ? 'back' : 'out'] = home.state.time;
}

function handle(r: FreightRegion, q: LineRequest) {
  if (q.type === 'offer') return offer(r, q);
  const t = r.transfers.find((t) => t.id === q.id);
  if (!t) return;
  const { run, home } = r;
  if (q.type === 'accept' && t.phase === 'offered') {
    t.phase = 'accepted';
    run.phase = 'departing';
    run.reserved = true;
  } else if (q.type === 'depart' && t.phase === 'accepted') {
    depart(r, t, q);
  } else if (
    q.type === 'enter' &&
    t.phase === 'departed' &&
    home.tick >= t.arrivesAt!
  ) {
    t.phase = 'entered';
    run.phase = 'entering';
  } else if (q.type === 'withdraw' && t.phase !== 'entered') {
    t.phase = 'withdrawn';
    run.phase = run.homeward ? 'empty' : 'ready';
    run.reserved = false;
  } else return;
  t.revision++;
}

function exchangeTrains(r: FreightRegion) {
  const { home, port, run, transfers } = r;
  const [from, to] = run.homeward ? [port, home] : [home, port];
  for (const q of exchange(from, transfers)) handle(r, q);
  const t = transfers.at(-1);
  if (!t) return;
  for (const q of exchange(to, transfers)) handle(r, q);
  if (t.phase === 'offered' && !to.answers[t.id]) {
    if (!entryPossible(to, t)) {
      run.wait = 'Aufnahmegleis oder Einfahrt belegt';
      return;
    }
    delete run.wait;
    answerOffer(to, t.id, 'accept');
  }
  if (t.phase === 'departed' && !from.applied.includes(t.id))
    exchange(from, transfers);
  if (t.phase === 'entered' && !to.applied.includes(t.id))
    exchange(to, transfers);
}

function stopped(s: GameState, c: Consist) {
  return (
    !c.offstage &&
    !c.journey &&
    !c.speed &&
    !c.target &&
    !s.transfers.trips.some((t) => t.consistId === c.id)
  );
}

function shunt(s: GameState, c: Consist) {
  dispatchCommand(
    s,
    { type: 'movementMode', consistId: c.id, mode: 'shunt' },
    automatic,
  );
  dispatchCommand(
    s,
    {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'g4',
      distance: s.network.edges.g4.geometry.length / 2,
    },
    automatic,
  );
}

function arrival(r: FreightRegion) {
  const { home, port, run } = r;
  const to = run.homeward ? home : port;
  const s = to.state;
  const c = consist(to, run);
  if (!c || c.offstage) return;
  const portal = requireNeighbourPortal(s.network, to.partner, 'inbound');
  if (!lineStatus(s, portal.lineId).consistIds.includes(c.id))
    run.reserved = false;
  if (!stopped(s, c)) return;
  if (run.homeward) {
    run.times.home = s.time;
    run.phase = 'home';
    home.state.paused = true;
    return;
  }
  run.times.arrival ??= s.time;
  shunt(s, c);
  run.phase = 'shunting';
}

function beginUnloading(s: GameState, c: Consist, run: RegionalFreight) {
  const order = s.orders.find((o) => o.vehicleId === run.wagon);
  if (!order || order.transportId !== run.transportId)
    throw Error('Empfangsauftrag fehlt.');
  dispatchCommand(
    s,
    {
      type: 'stationCargo',
      consistId: c.id,
      step: {
        kind: 'unload',
        site: 'g4',
        orderIds: [order.id],
        label: 'Holz entladen',
      },
    },
    automatic,
  );
  run.phase = 'unloading';
}

function unload({ port, home, run }: FreightRegion) {
  const s = port.state;
  const c = consist(port, run)!;
  if (!stopped(s, c)) return;
  if (run.phase === 'shunting') beginUnloading(s, c, run);
  run.load = s.vehicles[run.wagon].load;
  run.delivered = s.economy.transports.find(
    (t) => t.id === run.transportId,
  )!.delivered;
  if (run.load > 0 || run.delivered < run.amount - 1e-6) return;
  run.times.unloaded = s.time;
  run.phase = 'empty';
  home.state.paused = true;
}

export function advanceFreightRegion(r: FreightRegion) {
  const { home, port, run } = r;
  if (home.state.paused || (run.phase === 'home' && !run.district)) return;
  try {
    order(r);
    for (const station of [home, port]) {
      tick(station.state);
      station.tick++;
    }
    finishRelay(home.state);
    advanceDistrictFreight(home.state, port.state);
    if (['offered', 'departing', 'transit', 'entering'].includes(run.phase))
      exchangeTrains(r);
    if (run.phase === 'entering') arrival(r);
    if (run.phase === 'shunting' || run.phase === 'unloading') unload(r);
    run.stock = stock(port.state, 'g4', 'Schnittholz');
  } catch (e) {
    run.wait = e instanceof Error ? e.message : 'Fahrt unterbrochen';
    home.state.paused = true;
  }
}
