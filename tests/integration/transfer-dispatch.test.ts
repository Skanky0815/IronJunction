import { expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { transferFormation } from '../../src/simulation/transfer-formation';
import { lineOfPortal } from '../../src/simulation/virtual-line-dispatch';
import { freightYardTrack } from '../../src/simulation/neighbour-yard';
import { neighbourOf } from '../../src/simulation/neighbours';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { finishOrders } from '../helpers/cargo';
import { trainLabel } from '../../src/simulation/train-numbers';
import { voiceText } from '../../src/shared/voice-lines';

function order(s: GameState, neighbourId: string, consistId = 'c1') {
  register(s, neighbourId, consistId);
  applyCommand(s, {
    type: 'offerTransfer',
    tripId: s.transfers.trips.at(-1)!.id,
  });
}

function register(s: GameState, neighbourId: string, consistId = 'c1') {
  const c = s.consists.find((c) => c.id === consistId)!;
  const formation = {
    ...transferFormation(s, c, neighbourId),
    acceptViolations: true,
  };
  applyCommand(s, {
    type: 'departTransfer',
    consistId,
    neighbourId,
    formation,
  });
  expect(s.transfers.trips.at(-1)?.consistId, s.events.at(-1)?.message).toBe(
    consistId,
  );
}
function advance(s: GameState, n = 50) {
  for (let i = 0; i < n; i++) tick(s);
}
function occupy(s: GameState, side: string, free: number, duration: number) {
  const line = lineOfPortal(s, side);
  const { tracks } = neighbourOf(s.network, line.id);
  for (let i = 0; i < tracks - free; i++)
    line.arrivals.push({ label: 'P ' + i, until: s.time + duration });
}
function stage(wagons = false) {
  const s = loadingWorld();
  const c = s.consists[0];
  c.path = [{ edgeId: 'g4', direction: 1 }];
  c.head = 180;
  if (wagons) {
    const cars = s.consists.splice(1, 1)[0];
    finishOrders(s, cars.vehicleIds);
    c.vehicleIds.push(...cars.vehicleIds);
  }
  return s;
}
const reload = (s: GameState) => validateSave(JSON.parse(JSON.stringify(s)));
for (const [station, side] of [
  ['westhafen', 'west'],
  ['lindenau', 'east'],
] as const) {
  for (const wagons of [true, false]) {
    it(`${station} nimmt ${wagons ? 'Üb' : 'Lz'} genau einmal an und wartet auf die Ausfahrterlaubnis`, () => {
      const s = stage(wagons);
      order(s, station);
      const trip = s.transfers.trips[0];
      expect(trip.train.category).toBe(wagons ? 'Üb' : 'Lz');
      expect(trip.waitReason).toContain('Ausfahrterlaubnis');
      expect(lineOfPortal(s, side).accepted).toEqual(['c1']);
      const loaded = reload(s);
      advance(loaded);
      const line = lineOfPortal(loaded, side);
      expect(line.direction).toBe('neutral');
      expect(line.accepted).toEqual(['c1']);
      expect(loaded.reservations).toHaveLength(0);
      expect(loaded.consists[0].target).toBeNull();
      expect(
        loaded.events.filter((e) => e.radio?.line?.id === 'train-accepted'),
      ).toHaveLength(1);
      applyCommand(loaded, {
        type: 'requestLinePermission',
        lineId: line.id,
        direction: 'outbound',
      });
      advance(loaded);
      expect(loaded.transfers.trips[0].waitReason).toBe('');
      expect(lineOfPortal(loaded, side).accepted).toEqual(['c1']);
      expect(loaded.consists[0].journey).toBeDefined();
      expect(
        loaded.consists[0].speed,
        loaded.consists[0].status,
      ).toBeGreaterThan(0);
    });
  }
}
it('bewahrt den letzten Platz über Laden und vergibt ihn nach Abmeldung einmal neu', () => {
  const s = stage();
  const second = structuredClone(s.consists[0]);
  second.id = 'zweite';
  second.path[0].edgeId = 'g1';
  s.ledger.balance = 400000;
  s.ledger.totals.Fracht = 375000;
  applyCommand(s, { type: 'buyVehicle', model: 'Preußische T 11' });
  applyCommand(s, { type: 'requestFreight' });
  const purchase = s.purchases[0].id;
  const freight = s.consists.find((c) => c.id === 'uebergabe')!;
  freight.vehicleIds = freight.vehicleIds.filter((id) => id !== purchase);
  second.vehicleIds = [purchase];
  s.consists.push(second);
  occupy(s, 'east', 1, 400);
  order(s, 'lindenau');
  order(s, 'lindenau', second.id);
  advance(s);
  expect(s.transfers.trips[1].waitReason).toContain('belegt');
  const loaded = reload(s);
  advance(loaded);
  expect(lineOfPortal(loaded, 'east').accepted).toEqual(['c1']);
  applyCommand(loaded, { type: 'cancelTransfer', locomotiveId: 'lok-01' });
  advance(loaded);
  expect(lineOfPortal(loaded, 'east').accepted).toEqual([second.id]);
  expect(loaded.transfers.trips).toHaveLength(1);
  expect(loaded.transfers.trips[0].waitReason).toContain('Ausfahrterlaubnis');
  expect(loaded.reservations).toHaveLength(0);
  expect(reload(loaded)).toEqual(loaded);
});
it('wartet bei passender Richtung mit Zusage auf Räumung des ersten Abschnitts', () => {
  const s = stage();
  const line = lineOfPortal(s, 'east');
  line.direction = 'outbound';
  line.block = { kind: 'permission' };
  const other = s.consists[1];
  other.offstage = 'east';
  line.accepted.push(other.id);
  line.trains.push({
    consistId: other.id,
    direction: 'outbound',
    position: 100,
    speed: 0,
  });
  order(s, 'lindenau');
  advance(s, 3);
  expect(line.accepted).toEqual([other.id]);
  expect(
    s.events.filter((e) => e.radio?.line?.id === 'line-busy'),
  ).toHaveLength(1);
  line.trains = [];
  line.accepted = [];
  tick(s);
  expect(line.accepted).toEqual(['c1']);
  line.trains.push({
    consistId: other.id,
    direction: 'outbound',
    position: 100,
    speed: 0,
  });
  line.accepted.push(other.id);
  advance(s, 3);
  expect(s.transfers.trips[0].waitReason).toContain('erster Abschnitt');
  expect(s.consists[0].target).toBeNull();
  expect(line.accepted).toEqual(['c1', other.id]);
  line.trains[0].position = 4000;
  advance(s, 3);
  expect(s.transfers.trips[0].waitReason).toBe('');
});

it('behält eine offene Anfrage bei voller Station und setzt den Auftrag nach Freiwerden fort', () => {
  const s = stage();
  const line = lineOfPortal(s, 'east');
  line.direction = 'outbound';
  line.block = { kind: 'permission' };
  occupy(s, 'east', 0, 200);
  line.arrivals[0].until = s.time + 2;
  order(s, 'lindenau');
  const loaded = reload(s);
  advance(loaded, 20);
  expect(loaded.transfers.trips).toHaveLength(1);
  expect(loaded.transfers.trips[0].waitReason).toContain('belegt');
  expect(loaded.consists[0].target).toBeNull();
  expect(lineOfPortal(loaded, 'east').accepted).toEqual([]);
  advance(loaded, 60);
  expect(lineOfPortal(loaded, 'east').accepted).toEqual(['c1']);
  expect(loaded.transfers.trips[0].waitReason).toBe('');
  expect(
    loaded.events.filter((e) => e.radio?.line?.id === 'station-full'),
  ).toHaveLength(1);
  expect(
    loaded.events.filter((e) => e.radio?.line?.id === 'train-accepted'),
  ).toHaveLength(1);
  expect(reload(loaded)).toEqual(loaded);
});

it.each([
  ['east', 'lindenau', 'P2', 'Sp2o'],
  ['west', 'westhafen', 'Q2', 'Sp2w'],
] as const)(
  'lässt die zugesagte Lz mit dem letzten Aufnahmeplatz nach %s ausfahren',
  (side, station, main, ground) => {
    const s = stage();
    const c = s.consists[0];
    c.path[0].edgeId = 'g1';
    const line = lineOfPortal(s, side);
    occupy(s, side, 1, 470);
    order(s, station);
    if (side === 'west') {
      applyCommand(s, { type: 'lockDetectedRoute', signalId: main });
      expect(s.preparedRoutes).toHaveLength(0);
      expect(lineOfPortal(s, side).direction).toBe('neutral');
    }
    applyCommand(s, {
      type: 'requestLinePermission',
      lineId: line.id,
      direction: 'outbound',
    });
    applyCommand(s, { type: 'lockDetectedRoute', signalId: main });
    expect(s.preparedRoutes.length, s.events.at(-1)?.message).toBe(1);
    for (
      let i = 0;
      i < 6000 && !(c.signalWait?.signalId === main && c.target === null);
      i++
    )
      tick(s);
    expect(c.signalWait?.signalId).toBe(main);
    expect(c.speed).toBe(0);
    expect(c.offstage).toBeUndefined();
    expect(lineOfPortal(s, side).trains).toHaveLength(0);
    for (const signalId of [ground, main])
      applyCommand(s, { type: 'signal', signalId, enabled: true });
    for (let i = 0; i < 9000 && !c.offstage; i++) tick(s);
    expect(c.offstage, c.status).toBe(side);
    expect(lineOfPortal(s, side).trains.map((t) => t.consistId)).toEqual([
      c.id,
    ]);
    expect(reload(s)).toEqual(s);
  },
);

it.each([
  ['westhafen', 'west', 'gustav-martens', 'allet voll'],
  ['lindenau', 'east', 'friedrich-lehmann', 'keen Gleis frei'],
] as const)(
  'wartet in Richtung %s auf die Anfrage und meldet jede Änderung einmal',
  (station, side, speaker, phrase) => {
    const s = stage();
    lineOfPortal(s, side).direction = 'outbound';
    register(s, station);
    const loaded = reload(s);
    advance(loaded, 100);
    const line = lineOfPortal(loaded, side);
    expect(line.accepted).toEqual([]);
    expect(loaded.consists[0].target).toBeNull();
    expect(loaded.consists[0].speed).toBe(0);
    const trip = loaded.transfers.trips[0];
    const label = trainLabel(trip.train);
    expect(
      loaded.events.some(
        (e) =>
          e.radio?.speaker === speaker && e.radio?.line?.vars.train === label,
      ),
    ).toBe(false);
    const reservedByFreight = freightYardTrack(loaded, station) ? 1 : 0;
    occupy(loaded, side, reservedByFreight, 200);
    const command = {
      type: 'offerTransfer',
      tripId: trip.id,
    } as const;
    applyCommand(loaded, command);
    applyCommand(loaded, command);
    advance(loaded);
    const calls = loaded.events.filter(
      (e) => e.radio?.line?.id === 'station-full',
    );
    expect(calls).toHaveLength(1);
    expect(calls[0].radio?.speaker).toBe(speaker);
    expect(voiceText(calls[0].radio?.line, speaker, 'falkenried')).toContain(
      phrase,
    );
    expect(calls[0].message).toContain('Lz');
    expect(line.accepted).toEqual([]);
    line.arrivals.pop();
    advance(loaded);
    expect(line.accepted).toEqual(['c1']);
    expect(
      loaded.events.filter((e) => e.radio?.line?.id === 'train-accepted'),
    ).toHaveLength(1);
  },
);
