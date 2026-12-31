import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { voiceText } from '../../src/shared/voice-lines';
import { applyCommand, tick } from '../../src/simulation/engine';
import { occupancy } from '../../src/simulation/track';
import { transferStaged } from '../../src/simulation/transfer-staging';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { createWorld } from '../../src/simulation/world';
import { runUntil } from '../helpers/scenario';

const locomotiveId = 'lok-01';
const start = { type: 'startShunting', locomotiveId } as const;
const deliver = {
  type: 'dispatchShunting',
  goal: 'deliver',
  locomotiveId,
} as const;
const calls = (s: GameState) =>
  s.events.filter((e) => e.radio?.line?.id === 'shunt-route');

it('plans without moving, loads assigned empties and stages the same vehicles for transfer', () => {
  const s = loadingWorld();
  s.time = 10 * 3600;
  const before = occupancy(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, deliver);
  expect(occupancy(s)).toEqual(before);
  expect(s.reservations).toHaveLength(0);
  expect(s.shunting[0].steps.map((step) => step.kind)).toEqual([
    'couple',
    'drive',
    'load',
  ]);
  const ids = s.shunting[0].dispatch!.orderIds;
  applyCommand(s, start);
  runUntil(s, () => s.shunting[0].status === 'done');
  expect(
    ids.every((id) => s.orders.find((o) => o.id === id)?.phase === 'ready'),
  ).toBe(true);
  applyCommand(s, { ...deliver, goal: 'form' });
  expect(s.shunting[0].dispatch?.goal).toBe('form');
  applyCommand(s, start);
  runUntil(s, () => s.shunting[0].status === 'done');
  expect(transferStaged(s, s.consists[0])).toBe(true);
  expect(calls(s)).toHaveLength(0);
  expect(
    s.consists
      .filter((c) => !c.offstage)
      .flatMap((c) => c.vehicleIds)
      .sort(),
  ).toEqual(before.map((p) => p.vehicleId).sort());
  expect(validateSave(s)).toEqual(s);
});

it('waits for the assigned wagons instead of substituting an unrelated group', () => {
  const s = loadingWorld();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, deliver);
  const assigned = s.shunting[0].dispatch!.orderIds;
  applyCommand(s, { type: 'switch', switchId: 'W11' });
  applyCommand(s, start);
  runUntil(s, () => s.shunting[0].reason.includes('Handweichen'));
  expect(s.shunting[0].reason).toContain('W11');
  const c = s.consists.find((x) => x.vehicleIds.includes(locomotiveId))!;
  const before = c.head;
  const wagons = [...c.vehicleIds];
  const deadline = s.time + 60;
  runUntil(s, () => s.time >= deadline);
  expect(c.head).toBe(before);
  expect(c.vehicleIds).toEqual(wagons);
  expect(s.shunting[0].dispatch!.orderIds).toEqual(assigned);
  applyCommand(s, { type: 'switch', switchId: 'W11' });
  runUntil(s, () => !!c.journey);
  expect(c.journey?.edgeId).toBe('mine');
});

it('requests the current track once at SpW across save and pause and awaits ordinary release', () => {
  let s = createWorld();
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId,
    steps: [
      { kind: 'drive', edgeId: 'g1', distance: 300, label: 'Erster Halt' },
      { kind: 'drive', edgeId: 'g3', distance: 200, label: 'Späteres Ziel' },
    ],
  });
  applyCommand(s, start);
  runUntil(s, () => calls(s).length === 1);
  const call = calls(s)[0].radio!;
  expect(voiceText(call.line, call.speaker, 'falkenried')).toBe(
    'Hier Otto auf der T 3. Ick steh an Fw · Hs W und will nach Gleis 2.',
  );
  expect(voiceText(call.line, call.speaker, 'standard')).toBe(
    'Hier Otto auf der T 3. Ich stehe an Fw · Hs W und möchte nach Gleis 2.',
  );
  expect(s.preparedRoutes).toHaveLength(0);
  const head = s.consists[0].head;
  applyCommand(s, { type: 'pauseShunting', locomotiveId });
  s = validateSave(JSON.parse(JSON.stringify(s)));
  applyCommand(s, start);
  for (let i = 0; i < 100; i++) tick(s);
  expect(calls(s)).toHaveLength(1);
  expect(s.consists[0].head).toBe(head);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  tick(s);
  expect(s.consists[0].speed).toBe(0);
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  runUntil(s, () => s.consists[0].speed > 0);
  expect(calls(s)).toHaveLength(1);
});

it('reports why a train cannot yet be formed', () => {
  const s = createWorld();
  applyCommand(s, { ...deliver, goal: 'form' });
  expect(s.shunting).toEqual([]);
  expect(s.events.at(-1)?.message).toContain('abholreifen');
});
