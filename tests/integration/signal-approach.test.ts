import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';

it('bremst nicht vor einem Signal, das während der Annäherung auf Fahrt gestellt wird', () => {
  const s = createWorld(),
    c = s.consists[0];
  // Manual interlocking: the route is locked, but SpW still shows Halt.
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  expect(c.stopReason).toBe('signal');
  expect(c.signalWait?.signalId).toBe('SpW');
  const signalStop = c.target!;
  for (let i = 0; i < 2000 && c.speed < 1; i++) tick(s);
  expect(c.speed).toBeGreaterThan(0);
  // The signal clears while the locomotive is still approaching.
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  tick(s);
  expect(c.target!).toBeGreaterThan(signalStop);
  expect(c.signalWait).toBeUndefined();
  // No stop in front of the signal: speed stays positive until passing it.
  for (let i = 0; i < 5000 && c.head < signalStop + 10; i++) {
    tick(s);
    expect(c.speed).toBeGreaterThan(0);
  }
  expect(validateSave(s)).toEqual(s);
  for (let i = 0; i < 30000 && c.journey; i++) tick(s);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'g1',
    distance: 300,
  });
});

it('hält weiterhin vor einem Signal, das während der Annäherung Halt zeigt', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  const signalStop = c.target!;
  for (let i = 0; i < 30000 && c.target !== null; i++) tick(s);
  expect(c.head).toBeCloseTo(signalStop, 6);
  expect(c.journey).toBeDefined();
  expect(c.signalWait?.signalId).toBe('SpW');
});
