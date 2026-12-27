import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate } from '../../src/simulation/track';
import { signalAspect } from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
import { yard } from '../helpers/yard';
import type { GameState } from '../../src/shared/types';

const tracks = [
  ['g2', 'Sp3o'],
  ['g3', 'Sp4o'],
  ['g4', 'Sp5o'],
] as const;

function until(s: GameState, done: () => boolean, limit = 20000) {
  for (let i = 0; i < limit && !done(); i++) tick(s);
  expect(done()).toBe(true);
}

function park(s: GameState, index: number, edgeId: string, head: number) {
  s.consists[index].path = [{ edgeId, direction: 1 }];
  s.consists[index].head = head;
}

function beforeP(edgeId: 'g2' | 'g3' | 'g4', slot: string) {
  const s = createWorld(),
    c = s.consists[0];
  yard(s, edgeId);
  const at = s.network.signals.find((x) => x.id === slot)!.position.distance;
  c.movementMode = 'train';
  park(s, 0, edgeId, at - 20);
  const other = edgeId === 'g2' ? 'g3' : 'g2';
  park(s, 1, other, 110);
  park(s, 2, other, 235);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: slot });
  applyCommand(s, { type: 'signal', signalId: slot, enabled: true });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'de',
    distance: 140,
  });
  until(s, () => c.speed === 0 && c.status === 'Wartet vor Signal P');
  return { s, c };
}

it.each(tracks)(
  'stellt P nach %s/%s, wenn der Zug schon vor P wartet',
  (edgeId, slot) => {
    const { s, c } = beforeP(edgeId, slot);
    expect(signalAspect(s, 'P')).toBe('halt');
    applyCommand(s, { type: 'signal', signalId: 'P', enabled: true });
    expect(s.events.at(-1)?.message).toContain('Freigabe');
    expect(signalAspect(s, 'P')).toBe('proceed');
    until(s, () => !c.journey);
    expect(locate(s.network, c.path, c.head)).toMatchObject({
      edgeId: 'de',
      distance: 140,
    });
    expect(signalAspect(s, 'P')).toBe('proceed');
    expect(signalAspect(s, slot)).toBe('proceed');
    expect(validateSave(s)).toEqual(s);
  },
);

it('hält P bei belegtem Folgeabschnitt auf Halt ohne zusätzliche Sperre', () => {
  const { s, c } = beforeP('g2', 'Sp3o');
  park(s, 2, 'de', 100);
  const head = c.head;
  const reservations = JSON.stringify([s.reservations, s.preparedRoutes]);
  applyCommand(s, { type: 'signal', signalId: 'P', enabled: true });
  for (let i = 0; i < 400; i++) tick(s);
  expect(signalAspect(s, 'P')).toBe('halt');
  expect(c.speed).toBe(0);
  expect(c.head).toBe(head);
  expect(JSON.stringify([s.reservations, s.preparedRoutes])).toBe(reservations);
  park(s, 2, 'g4', 235);
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'de',
    distance: 140,
  });
});

it('gibt P nach Vorbeifahrt des Zuges nicht erneut frei', () => {
  const { s, c } = beforeP('g2', 'Sp3o');
  applyCommand(s, { type: 'signal', signalId: 'P', enabled: true });
  until(s, () => !c.journey);
  expect(signalAspect(s, 'P')).toBe('proceed');
  applyCommand(s, { type: 'signal', signalId: 'Sp3o', enabled: false });
  expect(s.events.at(-1)?.message).toContain('verschlossen');
  applyCommand(s, { type: 'signal', signalId: 'P', enabled: false });
  applyCommand(s, { type: 'signal', signalId: 'P', enabled: true });
  expect(s.events.at(-1)?.message).toContain('Zuerst den eingestellten');
  expect(signalAspect(s, 'P')).toBe('halt');
});
