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
    const main = s.network.signals.find((sig) => sig.id === 'P2')!;
    const ground = s.network.signals.find((sig) => sig.id === 'Sp2o')!;
    expect(ground.position.distance).toBeLessThanOrEqual(
      main.position.distance,
    );
    c.path = [{ edgeId: 'g1', direction: 1 }];
    c.head = ground.position.distance - 30;
    c.movementMode = mode;
    main.enabled = false;
    ground.enabled = false;
    expect(nextClosedSignal(s, c, 'de', 90)?.signalId).toBe(
      mode === 'train' ? 'P2' : 'Sp2o',
    );
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'de',
      distance: 90,
    });
    for (let i = 0; i < 3000 && !(c.signalWait && c.target === null); i++)
      tick(s);
    expect(c.signalWait?.signalId).toBe(mode === 'train' ? 'P2' : 'Sp2o');
    tick(s);
    applyCommand(s, {
      type: 'requestLinePermission',
      lineId: 'east',
      direction: 'outbound',
    });
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'P2' });
    applyCommand(s, { type: 'signal', signalId: 'Sp2o', enabled: true });
    if (mode === 'train')
      applyCommand(s, { type: 'signal', signalId: 'P2', enabled: true });
    expect(signalAspect(s, 'P2')).toBe(mode === 'train' ? 'proceed' : 'halt');
    expect(signalAspect(s, 'Sp2o')).toBe('proceed');
    expect(ground.enabled).toBe(true);
    for (let i = 0; i < 8000 && c.journey; i++) tick(s);
    expect(c.journey, c.status).toBeUndefined();
    expect(locate(s.network, c.path, c.head)).toMatchObject({
      edgeId: 'de',
      distance: 90,
    });
    expect(validateSave(s)).toEqual(s);
  },
);

it('behält die Rangierfahrstraße beim Laden ohne Signalfreigabe', () => {
  const s = createWorld();
  const stock = s.consists.find((c) => c.path[0].edgeId === 'g2')!;
  stock.path = [{ edgeId: 'g1', direction: 1 }];
  stock.head = 350;
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpO' });
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.preparedRoutes[0].distance).toBeCloseTo(350);
  const loaded = validateSave(structuredClone(s));
  expect(loaded.preparedRoutes).toEqual(s.preparedRoutes);
  expect(signalAspect(loaded, 'N')).toBe('halt');
  expect(signalAspect(loaded, 'SpO')).toBe('halt');

  applyCommand(loaded, { type: 'signal', signalId: 'SpO', enabled: true });
  expect(signalAspect(loaded, 'SpO')).toBe('proceed');
  expect(signalAspect(loaded, 'N')).toBe('halt');
});
