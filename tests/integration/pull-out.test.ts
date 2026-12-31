import { expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { pullOutTarget } from '../../src/simulation/pull-out-goals';
import { createWorld } from '../../src/simulation/world';
import { consistLength, locate } from '../../src/simulation/track';
import { shuntLimitCandidates } from '../../src/simulation/shunt-permits';
import { validateSave } from '../../src/persistence/save';

function eastWorld(limitAt: number) {
  const s = createWorld();
  s.paused = false;
  const pos = s.network.stopMarkers.find((m) => m.id === 'Ra-O')!.position;
  pos.edgeId = 'de';
  pos.distance = limitAt;
  const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  c.path = [{ edgeId: 'de', direction: 1 }];
  c.head = 30;
  return { s, c };
}

function until(s: GameState, done: () => boolean, max = 4000) {
  for (let i = 0; i < max && !done(); i++) tick(s);
  expect(done()).toBe(true);
}

function tail(s: GameState, c: GameState['consists'][number]) {
  return locate(s.network, c.path, c.head - consistLength(s, c));
}

it('verlängert den Ausziehweg über die erste Weiche nur auf die reguläre Ausfahrt', () => {
  const { network } = createWorld();
  const target = pullOutTarget(network, 'SpO', 130);
  expect(target).toMatchObject({ edgeId: 'ef', beyondLimit: false });
  expect(target.distance).toBeCloseTo(25);
  expect(pullOutTarget(network, 'SpO', 315)).toMatchObject({
    edgeId: 'east',
    distance: 100,
    beyondLimit: false,
  });
  expect(pullOutTarget(network, 'SpO', 316)).toMatchObject({
    edgeId: 'east',
    distance: 101,
    beyondLimit: true,
    limitMarkerId: 'Ra-O',
  });
});

it('pulls the whole consist out behind the shunting signal when it fits', () => {
  const { s, c } = eastWorld(164);
  applyCommand(s, { type: 'pullOut', consistId: c.id, signalId: 'SpO' });
  expect(c.pullOut).toBeUndefined();
  until(s, () => c.target === null && !c.journey);
  expect(tail(s, c).distance).toBeGreaterThan(60);
  expect(locate(s.network, c.path, c.head).distance).toBeLessThan(164);
});

it('waits before the limit board, radios for permission and continues once granted', () => {
  const { s, c } = eastWorld(66);
  applyCommand(s, { type: 'pullOut', consistId: c.id, signalId: 'SpO' });
  until(s, () => !!c.pullOut?.requested);
  expect(locate(s.network, c.path, c.head).distance).toBe(30);
  expect(s.events.at(-1)?.radio?.role).toBe('driver');
  expect(s.events.at(-1)?.radio?.line?.vars?.signal).toBe('Fo · Hs O');
  expect(c.status).toContain('Freigabe');
  expect(shuntLimitCandidates(s, 'Ra-O')).toContainEqual(
    expect.objectContaining({ consistId: c.id, waiting: true }),
  );
  applyCommand(s, {
    type: 'shuntPermit',
    consistId: c.id,
    markerId: 'Ra-O',
    granted: true,
  });
  until(s, () => !c.pullOut && c.target === null && !c.journey);
  expect(tail(s, c).distance).toBeGreaterThan(60);
});

it('drops the pending pull-out when the player gives a new order', () => {
  const { s, c } = eastWorld(66);
  applyCommand(s, { type: 'pullOut', consistId: c.id, signalId: 'SpO' });
  until(s, () => !!c.pullOut?.requested);
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'de',
    distance: 20,
  });
  expect(c.pullOut).toBeUndefined();
});

it('runs a pull-out as a shunting step', () => {
  const { s, c } = eastWorld(164);
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId: 'lok-01',
    steps: [{ kind: 'pullOut', signalId: 'SpO', label: 'hinter Fo · Hs O' }],
  });
  applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
  until(s, () => s.shunting[0].status === 'done');
  expect(tail(s, c).distance).toBeGreaterThan(60);
});

it('saves a waiting pull-out and rejects an unknown one', () => {
  const s = createWorld(),
    c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  c.pullOut = {
    signalId: 'SpO',
    markerId: 'Ra-O',
    edgeId: 'de',
    distance: 80,
    requested: true,
  };
  expect(validateSave(s).consists.find((x) => x.id === c.id)?.pullOut).toEqual(
    c.pullOut,
  );
  c.pullOut.markerId = 'Ra-W';
  expect(() => validateSave(s)).toThrow('Ausziehauftrag');
});
