import { grantOffers } from '../helpers/line-arrival';
import { yard } from '../helpers/yard';
import { expect, it } from 'vitest';
import type { Consist, GameState } from '../../src/shared/types';
import { createGame } from '../../src/simulation/fixed-timetable';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';

const ENTRY = ['east', 'ef', 'de'];

function stoodBeforePlatform(
  s: GameState,
  find: () => Consist | undefined,
  arrived: () => boolean,
  each: (c: Consist) => void = () => {},
) {
  let stood = false;
  for (let i = 0; i < 40000 && !arrived(); i++) {
    tick(s);
    grantOffers(s);
    const c = find();
    if (!c || c.offstage) continue;
    each(c);
    const front = locate(s.network, c.path, c.head);
    if (ENTRY.includes(front.edgeId) && c.speed < 1e-6) stood = true;
    if (i % 400 === 0) expect(validateSave(s)).toEqual(s);
  }
  expect(arrived()).toBe(true);
  return stood;
}

it('lässt den Personenzug ohne Halt einfahren, wenn N und F bei der Annäherung schon Fahrt zeigen', () => {
  const s = createGame();
  yard(s, 'g0');
  let cleared = false;
  const stood = stoodBeforePlatform(
    s,
    () => s.consists.find((c) => c.id === s.passenger?.consistId),
    () => s.passenger!.phase === 'boarding',
    (c) => {
      const front = locate(s.network, c.path, c.head);
      if (cleared || front.edgeId !== 'east') return;
      cleared = true;
      for (const signalId of ['N', 'F'])
        applyCommand(s, { type: 'lockDetectedRoute', signalId });
      for (const signalId of ['N', 'SpO', 'F'])
        applyCommand(s, { type: 'signal', signalId, enabled: true });
    },
  );
  expect(cleared).toBe(true);
  expect(stood).toBe(false);
});

it('hält den Personenzug vor N, solange N Halt zeigt, und fährt nach Freigabe weiter', () => {
  const s = createGame();
  yard(s, 'g0');
  let waited = false;
  stoodBeforePlatform(
    s,
    () => s.consists.find((c) => c.id === s.passenger?.consistId),
    () => s.passenger!.phase === 'boarding',
    (c) => {
      if (waited || c.status !== 'Wartet vor Signal N') return;
      if (s.passenger!.phase !== 'atSignal') return;
      waited = true;
      for (const signalId of ['N', 'F'])
        applyCommand(s, { type: 'lockDetectedRoute', signalId });
      for (const signalId of ['N', 'SpO', 'F'])
        applyCommand(s, { type: 'signal', signalId, enabled: true });
    },
  );
  expect(waited).toBe(true);
});

it('lässt Personenzug und Übergabe im automatischen Stellwerk ohne Halt am Einfahrsignal einfahren', () => {
  const s = createGame();
  yard(s, 'g0');
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  expect(
    stoodBeforePlatform(
      s,
      () => s.consists.find((c) => c.id === s.passenger?.consistId),
      () => s.passenger!.phase === 'boarding',
    ),
  ).toBe(false);
  const w = createWorld();
  applyCommand(w, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(w, { type: 'requestFreight' });
  expect(
    stoodBeforePlatform(
      w,
      () => w.consists.find((c) => c.id === w.freight?.consistId),
      () => w.freight!.phase === 'clearingWest',
    ),
  ).toBe(false);
});
