import { expect, it } from 'vitest';
import type { GameState, WagonNeed } from '../../src/shared/types';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { transferFormation } from '../../src/simulation/transfer-formation';
import { lineOfPortal } from '../../src/simulation/virtual-line-dispatch';
import { portalById, offstageAt } from '../../src/simulation/portals';
import { validateSave } from '../../src/persistence/save';
import { purchasedVehicle } from '../../src/simulation/procurement';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import {
  tickNeighbourDelivery,
  YARD_MOVE_TIME,
} from '../../src/simulation/neighbour-yard-work';
import { loadRequestedStock } from '../../src/simulation/transfer-stock-loading';
import { finishOrders } from '../helpers/cargo';
import { releaseUnloadedWagons } from '../../src/simulation/cargo-release';
import { runUntil } from '../helpers/scenario';

const fish: WagonNeed = {
  classKey: 'nm',
  count: 1,
  loaded: true,
  commodity: 'Seefisch',
  destination: 'goodsShed',
};
const nm = 'reserve-westhafen-60201';
const outgoing = ['wagen-04', 'wagen-05', 'wagen-06'];
const line = (s: GameState) => lineOfPortal(s, 'west');

function westhafen(missing = false) {
  const s = loadingWorld();
  const c = s.consists.find((train) => train.id === 'c1')!;
  s.consists = s.consists.filter((train) => train.id !== 'c3');
  c.path = [{ edgeId: 'g1', direction: -1 }];
  c.head = 210;
  c.vehicleIds.push(addPwg(s), ...outgoing);
  finishOrders(s, outgoing);
  releaseUnloadedWagons(s);
  if (missing) moveNmToLindenau(s);
  applyCommand(s, {
    type: 'saveTransferDraft',
    draft: {
      locomotiveId: 'lok-01',
      neighbourId: 'westhafen',
      departure: s.time + 1800,
      returnDeparture: s.time + 3600,
      need: fish,
    },
  });
  const queued = s.transfers.drafts[0];
  applyCommand(s, {
    type: 'setTransferWagonDestination',
    wagonIds: outgoing.slice(1),
    neighbourId: 'westhafen',
  });
  applyCommand(s, {
    type: 'departTransfer',
    consistId: c.id,
    neighbourId: 'westhafen',
    formation: {
      ...transferFormation(s, c, 'westhafen'),
      acceptViolations: true,
    },
  });
  const trip = s.transfers.trips[0];
  expect(trip?.draft, s.events.at(-1)?.message).toEqual(queued);
  applyCommand(s, { type: 'offerTransfer', tripId: trip.id });
  expect(line(s).accepted).toEqual([c.id]);
  expect(
    trip.note
      ?.filter((w) => w.setOut)
      .map((w) => w.vehicleId)
      .sort(),
  ).toEqual(outgoing.slice(1));
  expect(trip.note?.filter((w) => !w.setOut).map((w) => w.vehicleId)).toEqual([
    'kauf-1',
    outgoing[0],
  ]);
  return { s, c, trip, queued };
}

function addPwg(s: GameState) {
  applyCommand(s, {
    type: 'buyVehicle',
    model: wagonClasses.find((w) => w.key === 'pwg')!.model,
  });
  const purchase = s.purchases[0];
  purchase.pickup = 'lindenau';
  s.vehicles[purchase.id] = purchasedVehicle(purchase);
  return purchase.id;
}

function moveNmToLindenau(s: GameState) {
  const placement = s.transfers.parkedWagons.find((w) => w.vehicleId === nm)!;
  const c = s.consists.find((train) => train.vehicleIds.includes(nm))!;
  Object.assign(
    c,
    offstageAt(portalById(s.network, 'east'), s.vehicles[nm].length),
  );
  Object.assign(placement, { neighbourId: 'lindenau', track: 'L4' });
}

function releaseWestward(s: GameState) {
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'west',
    direction: 'outbound',
  });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'Q2' });
  for (const signalId of ['Sp2w', 'Q2'])
    applyCommand(s, { type: 'signal', signalId, enabled: true });
}

it('fährt erst mit Freigabe vor Soll ab, setzt zwei Wagen ab und bietet den konkreten Nm an', () => {
  const { s, c, trip, queued } = westhafen();
  for (let i = 0; i < 80; i++) tick(s);
  expect(trip.phase).toBe('ordered');
  expect(c.target).toBeNull();
  releaseWestward(s);
  runUntil(s, () => trip.phase === 'departed');
  expect(trip.departedAt).toBeLessThan(queued.departure);
  runUntil(s, () => trip.phase === 'returning', 100000);
  expect(c.vehicleIds).toEqual(['lok-01', 'kauf-1', nm]);
  expect(s.orders.find((o) => o.vehicleId === nm)).toMatchObject({
    to: 'goodsShed',
    commodity: 'Seefisch',
  });
  expect(
    outgoing.every((id) =>
      s.transfers.parkedWagons.some((w) => w.vehicleId === id),
    ),
  ).toBe(true);
  runUntil(s, () => line(s).offers.some((o) => o.consistId === c.id));
  expect(line(s).trains.some((train) => train.consistId === c.id)).toBe(false);
  expect(validateSave(s)).toEqual(s);
});

it('behält den fehlenden Nm offen und holt die Lok erst auf ausdrückliche Lz-Anforderung zurück', () => {
  const { s, c, trip } = westhafen(true);
  releaseWestward(s);
  runUntil(s, () => trip.phase === 'arrived', 100000);
  for (let i = 0; i < 2000; i++) tick(s);
  expect(trip.phase).toBe('arrived');
  expect(trip.waitReason).toContain('angeforderten Wagen');
  expect(s.transfers.pickups).toHaveLength(0);
  const placed = s.transfers.parkedWagons.filter(
    (w) => w.neighbourId === 'westhafen',
  );
  s.time = 21 * 3600;
  applyCommand(s, { type: 'endDay' });
  expect(s.time).toBe(86400 + 8 * 3600);
  expect(c.offstage).toBe('west');
  expect(
    validateSave(s).transfers.parkedWagons.filter(
      (w) => w.neighbourId === 'westhafen',
    ),
  ).toEqual(placed);
  applyCommand(s, {
    type: 'returnTransfer',
    locomotiveId: 'lok-01',
    wagonIds: [],
  });
  expect(trip.train.category).toBe('Lz');
  runUntil(s, () => line(s).offers.some((o) => o.consistId === c.id));
  expect(line(s).trains.some((t) => t.consistId === c.id)).toBe(false);
  applyCommand(s, { type: 'grantDispatch', consistId: c.id });
  runUntil(s, () =>
    line(s).trains.some(
      (t) => t.consistId === c.id && t.direction === 'inbound',
    ),
  );
});

it('setzt Schotterwagen in Lindenau vor der Entladung von L4 nach L5 um und stellt Kohle bereit', () => {
  const s = loadingWorld();
  const id = 'wagen-01';
  finishOrders(s, [id]);
  const local = s.consists.find((c) => c.vehicleIds.includes(id))!;
  local.vehicleIds = local.vehicleIds.filter((wagon) => wagon !== id);
  const wagon = s.vehicles[id];
  s.consists.push({
    ...local,
    id: `c${s.nextId++}`,
    vehicleIds: [id],
    ...offstageAt(portalById(s.network, 'east'), wagon.length),
  });
  const position = { neighbourId: 'lindenau', track: 'L4', vehicleId: id };
  s.transfers.parkedWagons.push(position);
  tickNeighbourDelivery(s);
  expect(position).toMatchObject({ track: 'L4', move: { to: 'L5' } });
  expect(wagon.load).toBe(15);
  s.time += YARD_MOVE_TIME;
  tickNeighbourDelivery(s);
  expect(position).toEqual({
    neighbourId: 'lindenau',
    track: 'L5',
    vehicleId: id,
  });
  expect(wagon).toMatchObject({ load: 0, orderId: null });
  expect(
    loadRequestedStock(s, 'lindenau', {
      classKey: 'omk',
      count: 1,
      loaded: true,
      commodity: 'Kohle',
      destination: 'bw',
    }),
  ).toBe(1);
  expect(
    s.orders.find((o) => o.vehicleId === 'reserve-lindenau-60301'),
  ).toMatchObject({
    commodity: 'Kohle',
    to: 'bw',
    operation: 'unload',
  });
  expect(validateSave(s)).toEqual(s);
});
