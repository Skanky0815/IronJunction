import { grantOffers } from '../helpers/line-arrival';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { locate } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';
import { passengerTrack } from '../../src/simulation/passenger-crossings';

function waitingAtN() {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 600 });
  runUntil(
    s,
    (s) => grantOffers(s) || s.passenger!.phase === 'atSignal',
    60000,
  );
  return s;
}

function enter(s: GameState, switches: string[]) {
  for (const id of switches) applyCommand(s, { type: 'switch', switchId: id });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'F' });
  for (const signalId of ['SpO', 'F'])
    applyCommand(s, { type: 'signal', signalId, enabled: true });
}

const consist = (s: GameState) =>
  s.consists.find((c) => c.id === s.passenger!.consistId)!;
const front = (s: GameState) => {
  const c = consist(s);
  return locate(s.network, c.path, c.head);
};
const penalties = (s: GameState) =>
  s.ledger.entries.filter((e) => e.text.includes('Halt verfehlt'));

describe('Personenhalt am Bahnsteig der gestellten Fahrstraße', () => {
  for (const [track, switches] of [
    ['g1', []],
    ['g0', ['W13']],
  ] as const)
    it(`hält auf ${track} und wechselt dort die Fahrgäste`, () => {
      const s = waitingAtN();
      enter(s, [...switches]);
      runUntil(s, (s) => s.passenger!.phase === 'boarding', 20000);
      expect(front(s).edgeId).toBe(track);
      expect(penalties(s)).toHaveLength(0);
    });

  it('verbucht einen verfehlten Halt auf einem Gleis ohne Bahnsteig genau einmal', () => {
    const s = waitingAtN();
    enter(s, ['W04', 'W09']);
    runUntil(s, (s) => s.passenger!.phase === 'departing', 20000);
    expect(front(s).edgeId).toBe('g4');
    expect(s.passenger!.stops).toBe(0);
    expect(penalties(s)).toHaveLength(1);
    expect(s.events.some((e) => e.message.includes('Halt entfällt'))).toBe(
      true,
    );
    const copy = validateSave(structuredClone(s));
    for (let i = 0; i < 400; i++) tick(copy);
    expect(penalties(copy)).toHaveLength(1);
  });

  it('führt im Automatikbetrieb aufs rechte Bahnsteiggleis Richtung Westhafen', () => {
    const s = createWorld();
    parkShunterInShed(s);
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, {
      type: 'passengerSchedule',
      enabled: true,
      interval: 600,
    });
    runUntil(s, (s) => s.passenger!.phase === 'boarding', 60000);
    expect(s.passenger!.direction).toBe('westbound');
    expect(front(s).edgeId).toBe('g1');
    expect(penalties(s)).toHaveLength(0);
  });

  it('weicht im Automatikbetrieb aufs andere Bahnsteiggleis aus, solange die Übergabe Gleis 2 braucht', () => {
    const s = waitingAtN();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    expect(passengerTrack(s, s.passenger!)).toBe('g1');
    s.freight = { phase: 'requested' } as GameState['freight'];
    expect(passengerTrack(s, s.passenger!)).toBe('g0');
  });

  it('bevorzugt Gleis 1 für einen Personenzug Richtung Lindenau', () => {
    const s = waitingAtN();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    s.passenger!.direction = 'eastbound';
    expect(passengerTrack(s, s.passenger!)).toBe('g0');
  });
});

it('warnt vor Gleis 3 einmal, behält P 802 beim Laden und akzeptiert die korrigierte Einfahrt', () => {
  const s = waitingAtN();
  const parked = s.consists.find((c) => c.path[0].edgeId === 'g2')!;
  parked.path = [{ edgeId: 'saw', direction: 1 }];
  parked.head = 60;
  const warnings = (state: GameState) =>
    state.events.filter((e) => e.radio?.line?.id === 'route-mismatch');
  const points = ['W04', 'W03'];
  for (const switchId of points) applyCommand(s, { type: 'switch', switchId });
  for (const signalId of ['N', 'F'])
    applyCommand(s, { type: 'lockDetectedRoute', signalId });
  expect(warnings(s).map((e) => e.message)).toEqual([
    'Ähm, hier P 802. Ich soll in Falkenried Fahrgäste aufnehmen, aber Gleis 3 hat keinen Bahnsteig. Kannst du mir ein Bahnsteiggleis stellen?',
  ]);
  expect(warnings(s)[0].radio?.targets).toContainEqual({
    kind: 'signal',
    id: 'F',
  });
  const copy = validateSave(JSON.parse(JSON.stringify(s)));
  for (let i = 0; i < 200; i++) tick(copy);
  expect(warnings(copy)).toHaveLength(1);
  expect(penalties(copy)).toHaveLength(0);
  expect(consist(copy).speed).toBe(0);
  const route = copy.preparedRoutes.find((r) => r.signalId === 'F')!;
  applyCommand(copy, { type: 'releasePreparedRoute', routeId: route.id });
  for (const switchId of points)
    applyCommand(copy, { type: 'switch', switchId });
  applyCommand(copy, { type: 'lockDetectedRoute', signalId: 'F' });
  for (const signalId of ['N', 'SpO', 'F'])
    applyCommand(copy, { type: 'signal', signalId, enabled: true });
  runUntil(copy, (s) => s.passenger!.phase === 'boarding', 20000);
  expect(front(copy).edgeId).toBe('g1');
  expect(consist(copy).train?.number).toBe(802);
  expect(copy.passenger!.stops).toBe(1);
  expect(penalties(copy)).toHaveLength(0);
  expect(warnings(copy)).toHaveLength(1);
  expect(validateSave(copy)).toEqual(copy);
});

it('meldet eine bereits vorbereitete falsche Einfahrt beim Eintreffen auch vor Fahrtfreigabe', () => {
  const s = createWorld();
  parkShunterInShed(s);
  for (const switchId of ['W04', 'W09'])
    applyCommand(s, { type: 'switch', switchId });
  for (const signalId of ['N', 'F'])
    applyCommand(s, { type: 'lockDetectedRoute', signalId });
  const calls = () =>
    s.events.filter((e) => e.radio?.line?.id === 'route-mismatch');
  expect(calls()).toHaveLength(0);
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 600 });
  runUntil(s, (s) => grantOffers(s) || calls().length > 0, 60000);
  expect(calls()[0].message).toContain('Gleis 5 hat keinen Bahnsteig');
  runUntil(s, (s) => s.passenger!.phase === 'atSignal', 20000);
  expect(calls()).toHaveLength(1);
  expect(penalties(s)).toHaveLength(0);
});
