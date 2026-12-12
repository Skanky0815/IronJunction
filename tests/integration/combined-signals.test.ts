import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { signalAspect } from '../../src/simulation/signalling';
import { locate } from '../../src/simulation/track';
import { nextClosedSignal } from '../../src/simulation/signal-stops';
import { validateSave } from '../../src/persistence/save';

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
    applyCommand(s, { type: 'signal', signalId: 'SpO', enabled: true });
    if (mode === 'train')
      applyCommand(s, { type: 'signal', signalId: 'F', enabled: true });
    expect(signalAspect(s, 'F')).toBe(mode === 'train' ? 'proceed' : 'halt');
    expect(signalAspect(s, 'SpO')).toBe('proceed');
    expect(ground.enabled).toBe(true);
    for (let i = 0; i < 8000 && c.journey; i++) tick(s);
    expect(c.journey, c.status).toBeUndefined();
    expect(locate(s.network, c.path, c.head)).toMatchObject({
      edgeId: 'g1',
      distance: 300,
    });
    expect(validateSave(s)).toEqual(s);
  },
);

it('behält den gemeinsamen Weg beim Laden ohne Signalfreigabe', () => {
  const s = createWorld();
  const stock = s.consists.find((c) => c.path[0].edgeId === 'g2')!;
  stock.path = [{ edgeId: 'g1', direction: 1 }];
  stock.head = 350;
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'F' });
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.preparedRoutes[0].distance).toBeCloseTo(350);
  const loaded = validateSave(structuredClone(s));
  expect(loaded.preparedRoutes).toEqual(s.preparedRoutes);
  expect(signalAspect(loaded, 'F')).toBe('halt');
  expect(signalAspect(loaded, 'SpO')).toBe('halt');
  for (const signalId of ['SpO', 'F'])
    applyCommand(loaded, { type: 'signal', signalId, enabled: true });
  expect(signalAspect(loaded, 'SpO')).toBe('proceed');
  expect(signalAspect(loaded, 'F')).toBe('halt');
});
