import { platformDoorOpening } from '../../src/rendering/compartment-coach-platform';
import { stationPopulation } from '../../src/rendering/station-passenger-plan';
import { tick } from '../../src/simulation/engine';
import { departureState } from '../../src/test-levels/levels/e2e-kleinwalde-ausfahrt';
import { KW_LINE } from '../../src/simulation/kleinwalde-line';
import { expect, it } from 'vitest';
import { signalAspect } from '../../src/simulation/signalling';
import { switchLabel } from '../../src/shared/switch-labels';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { applyCommand } from '../../src/simulation/engine';
import { detectRoute } from '../../src/simulation/detected-routes';
import { geometryIssues } from '../../src/simulation/trackwork';
import { limitAhead } from '../../src/simulation/stop-markers';
import {
  consistLength,
  locate,
  routeTo,
  vehiclePoses,
} from '../../src/simulation/track';
import { advanceTo } from '../helpers/signal-network';

it('erreicht Umfahrt und Rampe über die vorgesehenen Weichen', () => {
  const s = kleinwalde();
  const { network } = s;
  expect(network.interlockings[0].switchIds).toEqual(['W1']);
  expect(switchLabel(network, 'W3')).toBe('W3');
  expect(network.switches[2]).toMatchObject({ id: 'W3', hand: true });
  expect(network.switches[1]).toMatchObject({
    id: 'W2',
    hand: true,
    branches: ['loading', 'loop'],
    active: 'loop',
  });
  expect(network.turnouts.find((t) => t.switchId === 'W2')?.side).toBe(-1);
  expect(geometryIssues(network)).toEqual([]);
  const via = (edgeId: string, direction: 1 | -1, target: string) =>
    routeTo(
      network,
      { edgeId, direction, distance: 25 },
      target,
      100,
      false,
    )?.legs.map((l) => l.edgeId);
  applyCommand(s, { type: 'switch', switchId: 'W1' });
  applyCommand(s, { type: 'switch', switchId: 'W3' });
  expect(via('head', -1, 'line')).toEqual(['head', 'loop', 'lead', 'line']);
  expect(via('line', 1, 'loading')).toBeUndefined();
  applyCommand(s, { type: 'switch', switchId: 'W2' });
  expect(via('line', 1, 'loading')).toEqual(['line', 'lead', 'loading']);
});

it('sichert den PmG von A bis zur H-Tafel und erkennt die Rückfahrt über P', () => {
  const s = kleinwalde();
  const c = s.consists[0];
  expect(s.paused).toBe(true);
  const a = s.network.signals.find((sig) => sig.id === 'A')!;
  const va = s.network.signals.find((sig) => sig.id === 'Va')!;
  expect(s.network.signals.find((sig) => sig.id === 'P')?.arms).toBe(1);
  expect(a.position.distance - va.position.distance).toBeCloseTo(700);
  expect(va.position.distance).toBeGreaterThan(c.head);
  expect(signalAspect(s, 'Va')).toBe('halt');
  expect(vehiclePoses(s).map((p) => s.vehicles[p.id].kind)).toEqual([
    'locomotive',
    'coach',
    'coach',
    'wagon',
    'wagon',
    'wagon',
  ]);
  expect(detectRoute(s, 'A')).toMatchObject({
    edgeId: 'platform',
    distance: 136,
  });
  applyCommand(s, {
    type: 'lockDetectedRoute',
    signalId: 'A',
    expectedEdgeId: 'platform',
  });
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  expect(signalAspect(s, 'Va')).toBe('proceed');
  applyCommand(s, { type: 'pause' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'platform',
    distance: 136,
  });
  advanceTo(s, () => !c.journey && c.speed === 0);
  const stop = locate(s.network, c.path, c.head);
  expect(stop.edgeId).toBe('platform');
  expect(stop.distance).toBeCloseTo(136, 6);
  const crowd = stationPopulation(s);
  for (let i = 0; i < 60; i++) tick(s);
  expect(platformDoorOpening(s, c.id)).toBe(1);
  expect(stationPopulation(s).count).toBe(crowd.count);
  expect(c.speed).toBe(0);
  expect(signalAspect(s, 'Va')).toBe('proceed');
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
  expect(signalAspect(s, 'Va')).toBe('halt');
  applyCommand(s, {
    type: 'releasePreparedRoute',
    routeId: s.preparedRoutes[0].id,
  });
  expect(detectRoute(s, 'P')).toMatchObject({ edgeId: 'line', distance: 10 });
});

it('lässt beim Ausziehen vor Ra 10 die W1 für den ganzen PmG frei', () => {
  const s = kleinwalde();
  const { network: n } = s;
  const length = n.edges.line.geometry.length;
  const path = [{ edgeId: 'line', direction: -1 as const }];
  const limit = limitAhead(s, path, 0, length, 'shunt')!;
  expect(limit.marker.position.distance).toBeGreaterThan(
    n.signals.find((sig) => sig.id === 'A')!.position.distance,
  );
  const clearance = n.turnouts.find((t) => t.switchId === 'W1')!.clearance.line;
  expect(limit.at - clearance).toBeGreaterThan(
    consistLength(s, s.consists[0]) + 5,
  );
  expect(limitAhead(s, path, 0, length, 'train')).toBeNull();
  expect(
    limitAhead(s, [{ edgeId: 'line', direction: 1 }], 0, length, 'shunt'),
  ).toBeNull();
});

it('verbindet W1 und W2 direkt mit spiegelbildlichen Bögen', () => {
  const { lead, loop, loading, kwCoal, kwRamp } = kleinwalde().network.edges;
  expect(lead.geometry.segments).toHaveLength(1);
  const a = lead.geometry.segments[0];
  const b = loop.geometry.segments[0];
  expect(b[0]).toEqual(a[3]);
  for (let i = 0; i < 4; i++) {
    expect(a[i].x + b[3 - i].x).toBeCloseTo(2 * a[3].x);
    expect(a[i].y + b[3 - i].y).toBeCloseTo(2 * a[3].y);
  }
  expect(
    loading.geometry.length + kwCoal.geometry.length + kwRamp.geometry.length,
  ).toBeGreaterThan(160);
});

it('verlangt auch bei erteilter Erlaubnis die Zuganmeldung in Lindenau', () => {
  const s = departureState();
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: KW_LINE,
    direction: 'outbound',
  });
  expect(s.lineBlocks[0].direction).toBe('outbound');
  applyCommand(s, {
    type: 'lockDetectedRoute',
    signalId: 'P',
    expectedEdgeId: 'line',
  });
  expect(s.preparedRoutes).toHaveLength(0);
  expect(signalAspect(s, 'P')).toBe('halt');
});
