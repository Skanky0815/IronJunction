import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { locate } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';

function waitingAtN() {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 600 });
  runUntil(s, (s) => s.passenger!.phase === 'atSignal', 60000);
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

  it('wählt im Automatikbetrieb weiter das planmäßige Gleis', () => {
    const s = waitingAtN();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    runUntil(s, (s) => s.passenger!.phase === 'boarding', 20000);
    expect(front(s).edgeId).toBe('g0');
  });
});
