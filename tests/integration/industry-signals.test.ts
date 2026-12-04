import { SIGNAL_STOP_DISTANCE } from '../../src/simulation/stop-distance';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { signalAspect } from '../../src/simulation/signalling';
import { locate } from '../../src/simulation/track';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { dispatchTraffic } from '../../src/simulation/traffic';
import { validateSave } from '../../src/persistence/save';

it.each(['saw', 'mine'])(
  'SpI sichert die Rangiereinfahrt nach %s und lässt Hauptsignale auf Hp0',
  (edgeId) => {
    const s = createWorld(),
      c = s.consists[0];
    const signal = s.network.signals.find((sig) => sig.id === 'SpI')!;
    expect(signal.interlockingId).toBe('Ai');
    expect(signal.position.direction).toBe(1);
    expect(signal.position.distance).toBeLessThan(
      s.network.edges.de.geometry.length -
        s.network.turnouts.find((t) => t.switchId === 'W05')!.clearance.de,
    );
    expect(
      routeCatalog(s.network, 'Ai')
        .filter((route) => route.signalId === 'SpI')
        .map((route) => route.edgeId)
        .sort(),
    ).toEqual(['east', 'mine', 'mineSiding', 'saw']);
    expect(
      routeCatalog(s.network, 'Ai').find(
        (route) => route.signalId === 'SpI' && route.edgeId === 'east',
      )!.distance,
    ).toBe(90);
    c.path = [{ edgeId: 'de', direction: 1 }];
    c.head = signal.position.distance - 20;
    applyCommand(s, {
      type: 'switch',
      switchId: edgeId === 'saw' ? 'W05' : 'W06',
    });
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId,
      distance: s.network.edges[edgeId].geometry.length - 20,
    });
    for (
      let i = 0;
      i < 2000 && !(c.target === null && c.signalWait?.signalId === 'SpI');
      i++
    )
      tick(s);
    expect(c.signalWait?.signalId).toBe('SpI');
    expect(locate(s.network, c.path, c.head)).toMatchObject({
      edgeId: 'de',
      distance: signal.position.distance - SIGNAL_STOP_DISTANCE,
    });
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpI' });
    expect(s.preparedRoutes[0].edgeId).toBe(edgeId);
    expect(signalAspect(s, 'SpI')).toBe('halt');
    applyCommand(s, { type: 'signal', signalId: 'SpI', enabled: true });
    expect(signalAspect(s, 'SpI')).toBe('proceed');
    for (const id of ['P', 'P1', 'F', 'N'])
      expect(signalAspect(s, id)).toBe('halt');
    expect(validateSave(s)).toEqual(s);
    for (let i = 0; i < 6000 && c.journey; i++) tick(s);
    expect(c.journey).toBeUndefined();
    expect(locate(s.network, c.path, c.head).edgeId).toBe(edgeId);
    expect(c.movementMode).toBe('shunt');
    expect(validateSave(s)).toEqual(s);
  },
);

it('wartet bei abgewiesenem Betriebsartwechsel statt eine festgelegte Rangierfahrt als Zugfahrt zu starten', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, {
    type: 'planMove',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  applyCommand(s, { type: 'setRoute', consistId: c.id });
  c.plan = { edgeId: 'g1', distance: 300 };
  const reservations = structuredClone(s.reservations);
  const controller = { waitReason: '' };
  dispatchTraffic(s, c, controller, 'Testzug', 'g1', 300, 'train');
  expect(controller.waitReason).toMatch(/anhalten|Fahrstraße/);
  expect(c.movementMode).toBe('shunt');
  expect(s.reservations).toEqual(reservations);
  expect(c.journey).toBeUndefined();
});
