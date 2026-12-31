import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import {
  moveWagonToTrack,
  remainingYardLength,
  tickNeighbourDelivery,
  YARD_MOVE_TIME,
} from '../../src/simulation/neighbour-yard-work';
import type { TransferTrip } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { transferTrackChoice } from '../../src/simulation/neighbour-yard';
import { transferFormation } from '../../src/simulation/transfer-formation';

function yard() {
  const state = createWorld();
  const consist = state.consists.find((c) => c.id === 'c1')!;
  const wagons = state.consists.find((c) => c.id === 'c3')!;
  consist.vehicleIds.push(...wagons.vehicleIds);
  state.consists = state.consists.filter((c) => c !== wagons);
  const note = wagons.vehicleIds.map((vehicleId, i) => ({
    vehicleId,
    orderId: null,
    destination: i === 0 ? 'westhafen' : null,
    setOut: i === 0,
  }));
  const trip: TransferTrip = {
    id: 'fahrt',
    consistId: consist.id,
    locomotiveId: 'lok-01',
    phase: 'ordered',
    neighbourId: 'westhafen',
    portalId: 'west',
    direction: 'west',
    train: { number: 45002, category: 'Üb' },
    offered: true,
    note,
    orderedAt: state.time,
    departedAt: null,
    arrivedAt: null,
    returnAt: null,
    waitReason: '',
    formation: {
      ...transferFormation(state, consist, 'westhafen'),
      acceptViolations: false,
      settled: false,
    },
  };
  return { state, consist, trip };
}

it('vergibt Aufnahme und Absetzen gemeinsam und lässt das letzte Gleis über eine zweite Zufahrt nicht doppelt zu', () => {
  const { state, consist, trip } = yard();
  const choice = transferTrackChoice(state, trip, consist);
  expect(choice).toEqual({ receiving: 'G1', setOut: 'G2' });
  if (typeof choice === 'string') throw Error(choice);
  state.transfers.trips.push({ ...trip, tracks: choice });
  const other = {
    ...trip,
    id: 'andere-fahrt',
    consistId: 'anderer-zug',
    portalId: 'Gw',
  };
  expect(transferTrackChoice(state, other, consist)).toBe('no-receiving-track');
  state.transfers.trips = [];
  expect(transferTrackChoice(state, other, consist)).toEqual(choice);
});

it('hält die Zusage zurück, wenn ein freies Aufnahmegleis ohne Absetzplatz übrig ist', () => {
  const { state, consist, trip } = yard();
  const [a, b, c] = trip.note!.map((w) => w.vehicleId);
  state.vehicles[a].length = 320;
  state.vehicles[b].length = 20;
  state.vehicles[c].length = 10;
  state.vehicles.block1 = { ...state.vehicles[b], id: 'block1', length: 300 };
  state.vehicles.block2 = { ...state.vehicles[b], id: 'block2', length: 200 };
  state.transfers.parkedWagons = [
    { neighbourId: 'westhafen', track: 'G2', vehicleId: 'block1' },
    { neighbourId: 'westhafen', track: 'G3', vehicleId: 'block2' },
  ];
  expect(transferTrackChoice(state, trip, consist)).toBe('no-set-out-track');
  state.transfers.parkedWagons.pop();
  expect(transferTrackChoice(state, trip, consist)).toEqual({
    receiving: 'G1',
    setOut: 'G3',
  });
});

it('reserviert beim Umsetzen von G3 nach F1 beide Gleise und sperrt den Westkopf', () => {
  const { state, consist, trip } = yard();
  const original = createWorld();
  const nm = state.transfers.parkedWagons.find(
    (w) => w.vehicleId === 'reserve-westhafen-60201',
  )!;
  nm.track = 'G3';
  const g3 = remainingYardLength(state, nm, 'G3');
  const f1 = remainingYardLength(state, nm, 'F1');
  expect(moveWagonToTrack(state, nm, 'F1')).toBe(true);
  expect(remainingYardLength(state, nm, 'G3')).toBe(g3);
  expect(remainingYardLength(state, nm, 'F1')).toBe(
    f1 - state.vehicles[nm.vehicleId].length,
  );
  expect(transferTrackChoice(state, { ...trip, portalId: 'Gw' }, consist)).toBe(
    'no-receiving-track',
  );
  expect(transferTrackChoice(state, trip, consist)).toBe('no-set-out-track');
  original.transfers.parkedWagons = state.transfers.parkedWagons;
  expect(validateSave(original).transfers.parkedWagons).toContainEqual(nm);
  state.time += YARD_MOVE_TIME;
  tickNeighbourDelivery(state);
  expect(nm.track).toBe('F1');
  expect(nm.move).toBeUndefined();
  expect(remainingYardLength(state, nm, 'G3')).toBeGreaterThan(g3);
});

it('vergibt in Lindenau drei Aufnahmegleise und erst nach vollständiger Räumung erneut', () => {
  const { state, consist, trip } = yard();
  const base = { ...trip, neighbourId: 'lindenau', portalId: 'east', note: [] };
  for (const id of ['L1', 'L2', 'L3']) {
    const next = { ...base, id, consistId: id };
    const choice = transferTrackChoice(state, next, consist);
    expect(choice).toEqual({ receiving: id, setOut: null });
    if (typeof choice === 'string') throw Error(choice);
    state.transfers.trips.push({ ...next, tracks: choice });
  }
  expect(transferTrackChoice(state, base, consist)).toBe('no-receiving-track');
  state.transfers.trips[0].phase = 'entering';
  expect(transferTrackChoice(state, base, consist)).toEqual({
    receiving: 'L1',
    setOut: null,
  });
});

it('erlaubt Absetzen am Zugschluss auf dem einzigen passenden Aufnahmegleis', () => {
  const { state, consist, trip } = yard();
  const blockers = ['G1', 'G3', 'G4'].map((track, i) => {
    const id = `block-${i}`;
    state.vehicles[id] = { ...state.vehicles['wagen-04'], id, length: 1e3 };
    return { vehicleId: id, track, neighbourId: 'westhafen' };
  });
  state.transfers.parkedWagons.push(...blockers);
  expect(transferTrackChoice(state, trip, consist)).toBe('no-set-out-track');
  trip.note = trip.note!.map((w, i) => ({ ...w, setOut: i === 2 }));
  expect(transferTrackChoice(state, trip, consist)).toEqual({
    receiving: 'G2',
    setOut: 'G2',
  });
});
