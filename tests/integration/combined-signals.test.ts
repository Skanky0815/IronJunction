import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { signalAspect } from '../../src/simulation/signalling';
import { locate } from '../../src/simulation/track';
import { nextClosedSignal } from '../../src/simulation/signal-stops';
import { validateSave } from '../../src/persistence/save';
import { oldFoSignals } from '../helpers/legacy';

it.each(['train', 'shunt'] as const)(
  'führt %s an der kombinierten Signalstelle mit dem passenden Signal',
  (mode) => {
    const s = createWorld(),
      c = s.consists[0];
    const main = s.network.signals.find((sig) => sig.id === 'F')!;
    const ground = s.network.signals.find((sig) => sig.id === 'SpO')!;
    expect(ground.position.distance).toBeGreaterThan(main.position.distance);
    c.path = [{ edgeId: 'de', direction: -1 }];
    c.head = s.network.edges.de.geometry.length - 150;
    c.movementMode = mode;
    main.enabled = false;
    ground.enabled = false;
    expect(nextClosedSignal(s, c, 'g1', 300)?.signalId).toBe(
      mode === 'train' ? 'F' : 'SpO',
    );
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'g1',
      distance: 300,
    });
    for (let i = 0; i < 3000 && !(c.signalWait && c.target === null); i++)
      tick(s);
    expect(c.signalWait?.signalId).toBe(mode === 'train' ? 'F' : 'SpO');
    tick(s);
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'F' });
    applyCommand(s, {
      type: 'signal',
      signalId: mode === 'train' ? 'F' : 'SpO',
      enabled: true,
    });
    expect(signalAspect(s, 'F')).toBe(mode === 'train' ? 'proceed' : 'halt');
    expect(signalAspect(s, 'SpO')).toBe('proceed');
    if (mode === 'train') expect(ground.enabled).toBe(false);
    for (let i = 0; i < 8000 && c.journey; i++) tick(s);
    expect(c.journey, c.status).toBeUndefined();
    expect(locate(s.network, c.path, c.head)).toMatchObject({
      edgeId: 'g1',
      distance: 300,
    });
    expect(validateSave(s)).toEqual(s);
  },
);

it('übernimmt einen v13-Zughalt vor SpO als Halt vor F ohne Positionssprung oder Zielverlust', () => {
  const s = createWorld(),
    c = s.consists[0];
  oldFoSignals(s);
  c.path = [{ edgeId: 'de', direction: -1 }];
  c.head = s.network.edges.de.geometry.length - 95;
  c.movementMode = 'train';
  c.stopReason = 'signal';
  c.journey = { edgeId: 'g1', distance: 300 };
  c.plan = { ...c.journey };
  c.signalWait = { ...c.journey, signalId: 'SpO' };
  s.network.signals.find((sig) => sig.id === 'SpO')!.enabled = false;
  const raw = { ...s, version: 13 },
    before = structuredClone(raw);
  const loaded = validateSave(raw);
  expect(raw).toEqual(before);
  const train = loaded.consists[0];
  expect(train.head).toBe(c.head);
  expect(train.journey).toEqual(c.journey);
  expect(train.signalWait).toBeUndefined();
  applyCommand(loaded, { type: 'lockDetectedRoute', signalId: 'F' });
  applyCommand(loaded, { type: 'signal', signalId: 'F', enabled: true });
  for (let i = 0; i < 8000 && train.journey; i++) tick(loaded);
  expect(train.journey, train.status).toBeUndefined();
  expect(validateSave(loaded)).toEqual(loaded);
});

it('migriert aktive v13-Zugreservierungen zur kombinierten Freigabe und setzt deterministisch fort', () => {
  const s = createWorld(),
    c = s.consists[0];
  oldFoSignals(s);
  s.interlockingMode = 'automatic';
  c.path = [{ edgeId: 'de', direction: -1 }];
  c.head = 20;
  c.movementMode = 'train';
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  for (let i = 0; i < 20; i++) tick(s);
  expect(s.reservations[0].signals.map((a) => a.signalId)).toEqual(
    expect.arrayContaining(['F', 'SpO']),
  );
  const loaded = validateSave({ ...s, version: 13 });
  expect(loaded.consists).toEqual(s.consists);
  expect(loaded.reservations[0].signals.map((a) => a.signalId)).toContain('F');
  expect(loaded.reservations[0].signals.map((a) => a.signalId)).not.toContain(
    'SpO',
  );
  const copy = validateSave(loaded);
  for (let i = 0; i < 1000; i++) {
    tick(loaded);
    tick(copy);
  }
  expect(copy).toEqual(loaded);
});

it.each([false, true])(
  'übernimmt einen alten SpO-Rangierhalt ohne Positionssprung (noch in Bremsfahrt: %s)',
  (moving) => {
    const s = createWorld(),
      c = s.consists[0];
    oldFoSignals(s);
    c.path = [{ edgeId: 'de', direction: -1 }];
    c.head = 20;
    s.network.signals.find((sig) => sig.id === 'SpO')!.enabled = false;
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'g1',
      distance: 300,
    });
    if (moving) {
      for (let i = 0; i < 20; i++) tick(s);
      expect(c.speed).toBeGreaterThan(0);
    } else {
      for (let i = 0; i < 3000 && c.target !== null; i++) tick(s);
    }
    expect(c.signalWait?.signalId).toBe('SpO');
    const loaded = validateSave({ ...s, version: 13 }),
      train = loaded.consists[0];
    expect(train.head).toBe(c.head);
    expect(train.speed).toBe(c.speed);
    expect(train.target).toBe(c.target);
    expect(train.signalWait).toBeUndefined();
    expect(train.journey).toEqual({ edgeId: 'g1', distance: 300 });
    const copy = validateSave(loaded);
    for (
      let i = 0;
      i < 8000 &&
      !(train.signalWait?.signalId === 'SpO' && train.target === null);
      i++
    ) {
      tick(loaded);
      tick(copy);
    }
    expect(train.signalWait?.signalId).toBe('SpO');
    const signal = loaded.network.signals.find((sig) => sig.id === 'SpO')!;
    expect(locate(loaded.network, train.path, train.head).distance).toBe(
      signal.position.distance + 5,
    );
    expect(train.journey).toEqual({ edgeId: 'g1', distance: 300 });
    expect(copy).toEqual(loaded);
    for (const state of [loaded, copy]) {
      applyCommand(state, { type: 'lockDetectedRoute', signalId: 'F' });
      applyCommand(state, { type: 'signal', signalId: 'SpO', enabled: true });
    }
    for (let i = 0; i < 8000 && train.journey; i++) {
      tick(loaded);
      tick(copy);
    }
    expect(train.journey, train.status).toBeUndefined();
    expect(copy).toEqual(loaded);
  },
);
