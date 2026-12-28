import { describe, expect, it } from 'vitest';
import type { TransferPhase } from '../../src/shared/linked-types';
import {
  directLink,
  restartStation,
  saveCheckpoint,
  stepSession,
  type LinkedSession,
} from '../helpers/linked-session';
import { answerOffer, openOffers } from '../../src/linked/station';
import { startStation } from '../../src/simulation/district';
import { applyCommand } from '../../src/simulation/engine';
import {
  advance,
  advanceUntil,
  arrivedAt,
  copies,
  FISH,
  fishReady,
  linkedGame,
  misplaced,
  randomLink,
  sendTimber,
  sendTrain,
  stationOf,
  T3,
  TIMBER,
  trainWith,
} from '../helpers/linked';

const PHASES: TransferPhase[] = ['offered', 'accepted', 'departed', 'entered'];
const STATIONS = ['falkenried', 'westhafen'];
const fleetOf = (session: LinkedSession) => Object.keys(copies(session));

function unloadTimber(session: LinkedSession) {
  const west = stationOf(session, 'westhafen').state;
  const id = trainWith(session, 'westhafen', T3)!.id;
  applyCommand(west, { type: 'movementMode', consistId: id, mode: 'shunt' });
  applyCommand(west, {
    type: 'driveTo',
    consistId: id,
    edgeId: 'g4',
    distance: west.network.edges.g4.geometry.length / 2,
  });
  advance(session, 100);
  advanceUntil(session, () => arrivedAt(session, 'westhafen'));
  applyCommand(west, { type: 'split', consistId: id, after: 1 });
  advanceUntil(session, () => west.vehicles[TIMBER].load < 0.02);
}

describe('Hin- und Rückfahrt', () => {
  it('bringt Schnittholz nach Westhafen und Seefisch nach Falkenried', () => {
    const session = linkedGame();
    const fleet = fleetOf(session);
    const east = stationOf(session, 'falkenried').state;
    const west = stationOf(session, 'westhafen').state;
    const before = structuredClone(east.vehicles['lok-01']);

    sendTimber(session);
    advanceUntil(session, () => arrivedAt(session, 'westhafen'));

    expect(trainWith(session, 'westhafen', T3)!.vehicleIds.sort()).toEqual([
      T3,
      TIMBER,
    ]);
    expect(west.vehicles[T3].number).toBe(before.number);
    expect(west.vehicles[T3].fuel).toBeLessThan(before.fuel);
    expect(west.vehicles[T3].mileage).toBeGreaterThan(before.mileage + 5);
    expect(west.vehicles[TIMBER]).toMatchObject({
      load: 8,
      cargo: 'Schnittholz',
    });
    expect(west.orders.find((o) => o.vehicleId === TIMBER)).toMatchObject({
      from: 'falkenried',
      to: 'g4',
      operation: 'unload',
      amount: 8,
    });
    expect(misplaced(session, fleet)).toEqual([]);
    expect(east.vehicles['lok-01']).toBeUndefined();

    unloadTimber(session);
    expect(
      west.economy.transports.find((t) => t.from === 'falkenried')!.delivered,
    ).toBeCloseTo(8, 1);
    advanceUntil(session, () => fishReady(session));

    sendTrain(session, 'westhafen', FISH, 'g3');
    advanceUntil(session, () => arrivedAt(session, 'falkenried'));

    expect(misplaced(session, fleet)).toEqual([]);
    expect(trainWith(session, 'falkenried', T3)!.vehicleIds.sort()).toEqual([
      'lok-01',
      FISH,
    ]);
    expect(east.vehicles['lok-01'].number).toBe(before.number);
    expect(east.vehicles[FISH].load).toBeCloseTo(15);
    expect(east.orders.find((o) => o.vehicleId === FISH)).toMatchObject({
      from: 'westhafen',
      to: 'goodsShed',
      operation: 'unload',
    });
    for (const good of ['Schnittholz', 'Seefisch'] as const)
      expect(
        east.linked!.traded[good]! + west.linked!.traded[good]!,
      ).toBeCloseTo(0);
    expect(session.office.transfers.map((t) => t.phase)).toEqual([
      'entered',
      'entered',
    ]);
  });
});

describe('Störfälle', () => {
  it.each([1, 7, 42, 1912])(
    'verkraftet verlorene, doppelte und verspätete Meldungen (Folge %i)',
    (seed) => {
      const session = linkedGame(randomLink(seed));
      const fleet = fleetOf(session);
      sendTimber(session);
      advanceUntil(session, () => {
        for (const at of Object.values(copies(session)))
          if (at.length > 1) throw Error('Fahrzeug doppelt vorhanden.');
        return arrivedAt(session, 'westhafen');
      });
      advance(session, 1000);
      expect(misplaced(session, fleet)).toEqual([]);
      expect(session.office.transfers).toHaveLength(1);
    },
  );

  it.each(
    PHASES.flatMap((phase) => STATIONS.map((id) => [phase, id] as const)),
  )('übersteht im Zustand %s einen Neustart von %s', (phase, id) => {
    const session = linkedGame();
    const fleet = fleetOf(session);
    sendTimber(session);
    advanceUntil(session, () => session.office.transfers[0]?.phase === phase);
    restartStation(session, id);
    advance(session, 50);
    restartStation(session, id);
    advanceUntil(session, () => arrivedAt(session, 'westhafen'));
    expect(misplaced(session, fleet)).toEqual([]);
    expect(stationOf(session, id).tick).toBe(session.office.tick);
    expect(stationOf(session, 'westhafen').state.vehicles[TIMBER].load).toBe(8);
  });

  it('holt die Rückfahrt nach einem Neustart beider Bahnhöfe nach', () => {
    const session = linkedGame();
    const fleet = fleetOf(session);
    sendTimber(session);
    advanceUntil(session, () => arrivedAt(session, 'westhafen'));
    advanceUntil(session, () => fishReady(session));
    sendTrain(session, 'westhafen', FISH, 'g3');
    advanceUntil(
      session,
      () => session.office.transfers[1]?.phase === 'departed',
    );
    for (const id of STATIONS) restartStation(session, id);
    advanceUntil(session, () => arrivedAt(session, 'falkenried'));
    expect(misplaced(session, fleet)).toEqual([]);
    expect(
      stationOf(session, 'falkenried').state.vehicles[FISH].load,
    ).toBeCloseTo(15);
  });

  it('gleicht einen Bahnhof nach langer Trennung ab', () => {
    let online = true;
    const session = linkedGame({
      ...directLink,
      online: (id) => online || id !== 'falkenried',
    });
    const fleet = fleetOf(session);
    sendTimber(session);
    advanceUntil(
      session,
      () => session.office.transfers[0]?.phase === 'departed',
    );
    online = false;
    advanceUntil(session, () => arrivedAt(session, 'westhafen'));
    expect(
      Object.values(copies(session)).filter((at) => at.length > 1),
    ).toEqual([]);
    online = true;
    advance(session, 5);
    expect(misplaced(session, fleet)).toEqual([]);
  });
});

describe('Annahme und Freigabe', () => {
  it('hält einen abgelehnten Zug im Bahnhof und erlaubt ein neues Angebot', () => {
    const session = linkedGame();
    const fleet = fleetOf(session);
    sendTimber(session);
    const west = stationOf(session, 'westhafen');
    while (!openOffers(west).length) stepSession(session);
    answerOffer(west, openOffers(west)[0].id, 'refuse');
    for (let i = 0; i < 2000; i++) stepSession(session);
    const { state } = stationOf(session, 'falkenried');
    const trip = state.transfers.trips[0];
    expect(session.office.transfers.map((t) => t.phase)).toEqual(['refused']);
    expect(trip).toMatchObject({ offered: false, phase: 'ordered' });
    expect(misplaced(session, fleet)).toEqual([]);
    applyCommand(state, { type: 'offerTransfer', tripId: trip.id });
    stepSession(session);
    expect(session.office.transfers.map((t) => t.phase)).toEqual([
      'refused',
      'offered',
    ]);
  });

  it('lässt den Zug ohne Zusage nicht ausfahren', () => {
    const session = linkedGame();
    sendTimber(session);
    for (let i = 0; i < 20000; i++) stepSession(session);
    const { state } = stationOf(session, 'falkenried');
    expect(state.transfers.trips[0].waitReason).toContain('Westhafen');
    expect(state.vehicles['lok-01']).toBeDefined();
    expect(session.office.transfers[0].phase).toBe('offered');
  });

  it('zieht das Angebot zurück, wenn die Übergabe abgemeldet wird', () => {
    const session = linkedGame();
    const fleet = fleetOf(session);
    sendTimber(session);
    advanceUntil(session, () => !!session.office.transfers.length);
    const station = stationOf(session, 'falkenried');
    applyCommand(station.state, {
      type: 'cancelTransfer',
      locomotiveId: 'lok-01',
    });
    saveCheckpoint(session, station);
    advance(session, 20);
    expect(session.office.transfers[0].phase).toBe('withdrawn');
    expect(misplaced(session, fleet)).toEqual([]);
  });

  it('sperrt örtliche Uhr und virtuelle Wagen des Mitspielers', () => {
    const { state } = stationOf(linkedGame(), 'falkenried');
    applyCommand(state, { type: 'pause' });
    expect(state.paused).toBe(false);
    expect(state.events.at(-1)!.message).toContain('gemeinsame Uhr');
    expect(
      state.consists.filter((c) => c.id.includes('reserve-westhafen')),
    ).toEqual([]);
  });

  it('lässt das Einzelspiel unverändert', () => {
    const state = startStation('falkenried', false);
    expect(state.linked).toBeUndefined();
    expect(state.vehicles.rungenwagen).toBeUndefined();
    expect(state.consists.some((c) => c.id.includes('reserve-westhafen'))).toBe(
      true,
    );
  });
});
