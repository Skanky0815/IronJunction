import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  signalAspect,
  signalFlankReason,
} from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
import { yard } from '../helpers/yard';
import { t3BeforeA } from '../helpers/west-entry';

it('sichert eine Fahrstraße mit Flankenschutz-Signalen und sperrt deren Fahrtstellung', () => {
  const s = createWorld();
  t3BeforeA(s);
  yard(s, 'g4');
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  const route = s.preparedRoutes[0];
  expect(route.edgeId).toBe('g4');
  expect(route.reservation.flankSignals.map((f) => f.signalId).sort()).toEqual([
    'Sp3w',
    'Sp4w',
  ]);
  expect(signalFlankReason(s, 'Sp4w')).toContain('Signal A');
  applyCommand(s, { type: 'signal', signalId: 'Sp4w', enabled: false });
  applyCommand(s, { type: 'signal', signalId: 'Sp4w', enabled: true });
  expect(s.events.at(-1)?.message).toContain('Flankenschutz');
  expect(s.network.signals.find((x) => x.id === 'Sp4w')!.enabled).toBe(false);
  expect(signalAspect(s, 'Sp4w')).toBe('halt');
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  applyCommand(s, { type: 'releasePreparedRoute', routeId: route.id });
  expect(signalFlankReason(s, 'Sp4w')).toBeNull();
});

it('gibt den Flankenschutz erst nach Räumung der geschützten Weiche frei', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g4',
    distance: 200,
  });
  const r = () => s.reservations.find((x) => x.consistId === c.id);
  expect(
    r()!
      .flankSignals.map((f) => f.signalId)
      .sort(),
  ).toEqual(['Sp3w', 'Sp4w']);
  let releasedWhileProtectedSwitchLocked = false;
  for (let i = 0; i < 20000 && c.journey; i++) {
    tick(s);
    const current = r();
    if (!current) break;
    const w02 = current.switches.some((l) => l.switchId === 'W02');
    const flank = current.flankSignals.some((f) => f.signalId === 'Sp3w');
    if (w02 && !flank) releasedWhileProtectedSwitchLocked = true;
  }
  expect(releasedWhileProtectedSwitchLocked).toBe(false);
  expect(signalFlankReason(s, 'Sp3w')).toBeNull();
});

it('weist eine Fahrstraße ab, deren Signal anderswo Flankenschutz leistet, ohne Weichen zu verstellen', () => {
  const s = createWorld();
  t3BeforeA(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'A',
    edgeId: 'g4',
    distance: 150,
  });
  expect(s.preparedRoutes).toHaveLength(1);
  const points = s.network.switches.map((sw) => sw.active);
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'Sp4w',
    edgeId: 'west',
    distance: 35,
  });
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.events.at(-1)?.kind).toBe('warning');
  expect(s.network.switches.map((sw) => sw.active)).toEqual(points);
});
