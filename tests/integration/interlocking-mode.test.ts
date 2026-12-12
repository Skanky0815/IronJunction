import { loadingWorld } from '../../src/test-levels/loading-world';
import { grantOffers } from '../helpers/line-arrival';
import { LINE_LAYOUT } from '../../src/simulation/world-line-layout';
import { SIGNAL_STOP_DISTANCE } from '../../src/simulation/stop-distance';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { requiredPoints } from '../../src/simulation/interlocking';
import { locate } from '../../src/simulation/track';
import { signalAspect } from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
import { stationHalt } from '../../src/simulation/station-arrival';
import { FREIGHT_BAGGAGE } from '../../src/simulation/freight-fleet';

it('stellt automatisch nur erforderliche Weichen und rollt bei abgewiesener Festlegung alle Stelländerungen zurück', () => {
  const s = createWorld();
  applyCommand(s, {
    type: 'planMove',
    consistId: 'c1',
    edgeId: 'g2',
    distance: 300,
  });
  applyCommand(s, { type: 'setRoute', consistId: 'c1' });
  expect(s.reservations).toHaveLength(0);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  const points = s.network.switches.map((sw) => sw.active);
  const blocker = s.consists[2];
  blocker.path = [{ edgeId: 'west', direction: 1 }];
  blocker.head = 165;
  applyCommand(s, { type: 'setRoute', consistId: 'c1' });
  expect(s.network.switches.map((sw) => sw.active)).toEqual(points);
  expect(s.consists[0].target).toBeNull();
  blocker.path = [{ edgeId: 'g3', direction: 1 }];
  blocker.head = 235;
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  applyCommand(s, { type: 'setRoute', consistId: 'c1' });
  expect(s.reservations[0].phase).toBe('set');
  expect(s.network.switches[0].active).toBe('ab');
  expect(s.network.switches[1].active).toBe('g2w');
  expect(s.network.switches[3].active).toBe(points[3]);
  applyCommand(s, { type: 'interlockingMode', mode: 'manual' });
  expect(s.interlockingMode).toBe('automatic');
  expect(validateSave(s)).toEqual(s);
});

it('fährt auch manuell bis fünf Meter vor das erste Signal und fährt nach Weichenkorrektur und Signalfreigabe selbstständig weiter', () => {
  const s = loadingWorld();
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: false });
  applyCommand(s, { type: 'requestFreight' });
  const driver = s.consists.find((c) => c.id === 'uebergabe')!,
    originalPoints = s.network.switches.map((sw) => sw.active);
  for (let i = 0; i < 30000 && s.freight!.phase !== 'atSignal'; i++) {
    tick(s);
    grantOffers(s);
  }
  expect(s.freight!.phase).toBe('atSignal');
  expect(locate(s.network, driver.path, driver.head).distance).toBeCloseTo(
    LINE_LAYOUT.entry + SIGNAL_STOP_DISTANCE,
    5,
  );
  expect(driver.speed).toBe(0);
  expect(signalAspect(s, 'N')).toBe('halt');
  for (let i = 0; i < 100; i++) {
    tick(s);
    grantOffers(s);
  }
  expect(s.network.switches.map((sw) => sw.active)).toEqual(originalPoints);
  expect(driver.plan).toBeUndefined();
  const goal = stationHalt(s.network, 'g4', -1);
  expect(s.reservations).toHaveLength(0);
  expect(validateSave(s)).toEqual(s);
  for (const [id, branch] of requiredPoints(
    s,
    driver,
    goal.edgeId,
    goal.distance,
  ))
    if (s.network.switches.find((sw) => sw.id === id)!.active !== branch)
      applyCommand(s, { type: 'switch', switchId: id });
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'N',
    ...goal,
  });
  expect(s.preparedRoutes).toHaveLength(1);
  const head = driver.head;
  for (let i = 0; i < 100; i++) {
    tick(s);
    grantOffers(s);
  }
  expect(driver.head).toBe(head);
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
  for (let i = 0; i < 100; i++) {
    tick(s);
    grantOffers(s);
  }
  expect(driver.head).toBeGreaterThan(head);
  expect(s.preparedRoutes.map((p) => p.usedBy)).toEqual([driver.id]);
  for (let i = 0; i < 30000 && s.freight!.phase !== 'clearingWest'; i++)
    tick(s);
  expect(driver.vehicleIds).toEqual(['g8-01', FREIGHT_BAGGAGE]);
  expect(s.freight!.phase).toBe('clearingWest');
  expect(validateSave(s)).toEqual(s);
});
