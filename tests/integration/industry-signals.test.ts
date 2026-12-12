import { SIGNAL_STOP_DISTANCE } from '../../src/simulation/stop-distance';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { signalAspect } from '../../src/simulation/signalling';
import { locate } from '../../src/simulation/track';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { dispatchTraffic } from '../../src/simulation/traffic';
import { validateSave } from '../../src/persistence/save';

it.each(['manual', 'automatic'] as const)(
  'schützt die Ausfahrt P2 bis Bk2 bei belegtem Folgeabschnitt (%s)',
  (mode) => {
    const s = createWorld();
    s.interlockingMode = mode;
    const route = routeCatalog(s.network, 'Fo').find(
      (r) => r.signalId === 'P2' && r.endSignalId === 'Bk2',
    )!;
    expect(route.points.map((p) => p.switchId)).toEqual(
      expect.arrayContaining(['W13', 'W18']),
    );
    const c = s.consists[0];
    c.path = [{ edgeId: 'approachEast', direction: 1 }];
    c.head = route.distance - 5;
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'P2' });
    expect(s.preparedRoutes).toHaveLength(0);
    expect(signalAspect(s, 'P2')).toBe('halt');
  },
);

it.each(['saw', 'mine'])(
  'Sp2o sichert die Rangiereinfahrt nach %s und lässt Hauptsignale auf Hp0',
  (edgeId) => {
    const s = createWorld(),
      c = s.consists[0];
    const signal = s.network.signals.find((sig) => sig.id === 'Sp2o')!;
    expect(signal.interlockingId).toBe('Fo');
    expect(signal.position.direction).toBe(1);
    expect(
      routeCatalog(s.network, 'Fo')
        .filter((route) => route.signalId === 'Sp2o')
        .map((route) => route.edgeId)
        .sort(),
    ).toEqual(['mineLead', 'sawLead']);
    c.path = [{ edgeId: 'g1', direction: 1 }];
    c.head = signal.position.distance - 20;
    applyCommand(s, {
      type: 'switch',
      switchId: edgeId === 'saw' ? 'W13' : 'W18',
    });
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId,
      distance: s.network.edges[edgeId].geometry.length - 20,
    });
    for (
      let i = 0;
      i < 2000 && !(c.target === null && c.signalWait?.signalId === 'Sp2o');
      i++
    )
      tick(s);
    expect(c.signalWait?.signalId).toBe('Sp2o');
    expect(locate(s.network, c.path, c.head)).toMatchObject({
      edgeId: 'g1',
      distance: signal.position.distance - SIGNAL_STOP_DISTANCE,
    });
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'Sp2o' });
    const approach = s.preparedRoutes[0];
    expect(approach.edgeId).toBe(edgeId + 'Lead');
    expect(
      approach.reservation.switches.some((sw) =>
        ['W11', 'W19'].includes(sw.switchId),
      ),
    ).toBe(false);
    expect(signalAspect(s, 'Sp2o')).toBe('halt');
    applyCommand(s, { type: 'signal', signalId: 'Sp2o', enabled: true });
    expect(signalAspect(s, 'Sp2o')).toBe('proceed');
    for (const id of ['P', 'P2', 'N']) expect(signalAspect(s, id)).toBe('halt');
    expect(validateSave(s)).toEqual(s);
    for (let i = 0; i < 6000 && c.journey; i++) tick(s);
    expect(c.journey).toBeUndefined();
    const stop = locate(s.network, c.path, c.head);
    expect(stop.edgeId).toBe(approach.edgeId);
    expect(stop.distance).toBeCloseTo(approach.distance);
    applyCommand(s, { type: 'releasePreparedRoute', routeId: approach.id });
    expect(s.preparedRoutes).toHaveLength(0);
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId,
      distance: s.network.edges[edgeId].geometry.length - 20,
    });
    for (let i = 0; i < 6000 && c.journey; i++) tick(s);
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

it.each(['saw', 'mine'])(
  'sichert aus dem Ausziehgleis die Weiterfahrt nach %s',
  (edgeId) => {
    const s = createWorld(),
      c = s.consists[0];
    c.path = [{ edgeId: 'de', direction: 1 }];
    c.head = 100;
    const switchId = edgeId === 'saw' ? 'W13' : 'W18';
    applyCommand(s, { type: 'switch', switchId });
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId,
      distance: s.network.edges[edgeId].geometry.length - 20,
    });
    expect(c.journey?.edgeId).toBe(edgeId + 'Lead');
    const locked = s.reservations.flatMap((r) =>
      r.switches.map((sw) => sw.switchId),
    );
    expect(locked).toContain('W13');
    if (edgeId === 'mine') expect(locked).toContain('W18');
    for (let i = 0; i < 6000 && c.journey; i++) tick(s);
    expect(locate(s.network, c.path, c.head).edgeId).toBe(edgeId + 'Lead');
  },
);
