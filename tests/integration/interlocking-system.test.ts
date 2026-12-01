import { oldFoSignals } from '../helpers/legacy';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  signalStations,
  interlockingConfiguration,
  stationForSignal,
  stationGroundSignals,
} from '../../src/simulation/interlocking-system';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  detectRoute,
  routeCatalog,
} from '../../src/simulation/detected-routes';
import { signalHasRoute, signalAspect } from '../../src/simulation/signalling';
import { buildPreparedRoute } from '../../src/simulation/prepared-routes';
import { locate } from '../../src/simulation/track';
import type { GameState } from '../../src/shared/types';
import { oldEntranceSignals } from '../helpers/legacy';
import { validateSave } from '../../src/persistence/save';

it('konfiguriert Fw, Fo, Ai und Bw vollständig mit beliebig vielen zugeordneten Stellteilen und dauerhaftem Fahrstraßenkatalog', () => {
  const s = createWorld();
  const switchIds: string[] = [],
    signalIds: string[] = [];
  for (const id of ['Fw', 'Fo', 'Ai', 'Bw']) {
    const config = interlockingConfiguration(s.network, id)!;
    expect(config.box.id).toBe(id);
    expect(config.switches.length).toBeGreaterThan(0);
    expect(config.signals.length).toBeGreaterThan(0);
    expect(routeCatalog(s.network, id).length).toBeGreaterThan(0);
    switchIds.push(...config.switches.map((sw) => sw.id));
    signalIds.push(...config.signals.map((sig) => sig.id));
  }
  expect([...switchIds].sort()).toEqual(
    s.network.switches.map((sw) => sw.id).sort(),
  );
  expect([...signalIds].sort()).toEqual(
    s.network.signals.map((sig) => sig.id).sort(),
  );
  expect(new Set(signalIds).size).toBe(signalIds.length);
  expect(
    signalStations(s.network)
      .flatMap((site) => [
        ...(site.mainSignalId ? [site.mainSignalId] : []),
        ...site.shuntSignalIds,
        ...site.distantSignalIds,
      ])
      .sort(),
  ).toEqual(signalIds.sort());
});
it('verknüpft A/SpW und F/SpO ausdrücklich statt über räumliche Nähe und hält fremde Signale unabhängig', () => {
  const s = createWorld();
  expect(stationForSignal(s.network, 'SpW')?.mainSignalId).toBe('A');
  expect(stationGroundSignals(s.network, 'F').map((sig) => sig.id)).toEqual([
    'SpO',
  ]);
  expect(stationGroundSignals(s.network, 'P')).toEqual([]);
  s.network.signals.find((sig) => sig.id === 'SpW')!.position.distance -= 10;
  expect(stationGroundSignals(s.network, 'A').map((sig) => sig.id)).toEqual([
    'SpW',
  ]);
});
it('bereitet auch das östliche kombinierte Signal F/SpO auf dieselbe Weise für Rangierfreigaben vor', () => {
  const s = createWorld();
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'F' });
  expect(s.preparedRoutes[0].edgeId).toBe('g1');
  expect(signalHasRoute(s, 'SpO')).toBe(true);
  expect(signalAspect(s, 'SpO')).toBe('halt');
  applyCommand(s, { type: 'signal', signalId: 'SpO', enabled: true });
  expect(signalAspect(s, 'SpO')).toBe('proceed');
  expect(signalAspect(s, 'F')).toBe('halt');
  tick(s);
  expect(validateSave(s)).toEqual(s);
});

it('trennt Ai und Fo mit einflügeligem N und innerer Einfahrt F; Vn folgt automatisch ohne Fahrstraße', () => {
  const s = createWorld();
  expect(
    interlockingConfiguration(s.network, 'Ai')!.switches.map((sw) => sw.id),
  ).toEqual(['W05', 'W06']);
  const fo = interlockingConfiguration(s.network, 'Fo')!;
  expect(fo.box.point).toEqual({ x: 1105, y: 360 });
  expect(fo.switches.map((sw) => sw.id)).toEqual(['W03', 'W04', 'W09']);
  expect(
    interlockingConfiguration(s.network, 'Ai')!.signals.map((sig) => sig.id),
  ).toEqual(expect.arrayContaining(['N', 'Vn', 'SpS', 'SpM']));
  expect(stationForSignal(s.network, 'Vn')?.mainSignalId).toBe('N');
  expect(
    routeCatalog(s.network, 'Fo').some((route) => route.signalId === 'Vn'),
  ).toBe(false);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
  expect(signalAspect(s, 'Vn')).toBe('halt');
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
  expect(signalAspect(s, 'N')).not.toBe('halt');
  expect(signalAspect(s, 'Vn')).toBe('proceed');
  applyCommand(s, { type: 'signal', signalId: 'Vn', enabled: false });
  expect(signalAspect(s, 'Vn')).toBe('proceed');
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: false });
  expect(signalAspect(s, 'Vn')).toBe('halt');
  expect(validateSave(s)).toEqual(s);
});

it('migriert v10 samt vorbereiteter Fahrstraße und alten Ai-Zuordnungen ohne Positionsänderung nach v12', () => {
  const s = createWorld();
  oldEntranceSignals(s);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
  const positions = structuredClone(s.consists);
  const old = { ...s, version: 10 };
  const loaded = validateSave(old);
  expect(loaded.version).toBe(20);
  expect(loaded.consists).toEqual(positions);
  expect(loaded.preparedRoutes.map((p) => p.signalId)).toEqual(['N']);
  expect(loaded.network.interlockings.map((box) => box.id)).toEqual([
    'Fw',
    'Fo',
    'Ai',
    'Bw',
  ]);
  expect(
    loaded.network.signals.find((sig) => sig.id === 'SpS')?.interlockingId,
  ).toBe('Ai');
  expect(validateSave(loaded)).toEqual(loaded);
});

it('sichert N bis F unabhängig von W04 und lässt N nie Hp2 anzeigen', () => {
  const s = createWorld();
  const n = detectRoute(s, 'N')!;
  expect(n.edgeId).toBe('de');
  expect(n.distance).toBe(60);
  expect(n.reservation.switches.map((sw) => sw.switchId).sort()).toEqual([
    'W05',
    'W06',
  ]);
  expect(n.reservation.signals.map((sig) => sig.signalId)).toEqual(['N']);
  expect(
    routeCatalog(s.network, 'Ai')
      .filter((route) => route.signalId === 'N')
      .map((route) => route.endSignalId),
  ).toEqual(['F']);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
  applyCommand(s, { type: 'switch', switchId: 'W04' });
  applyCommand(s, { type: 'switch', switchId: 'W09' });
  expect(signalAspect(s, 'N')).toBe('proceed');
  expect(signalAspect(s, 'F')).toBe('halt');
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'F' });
  expect(s.preparedRoutes).toHaveLength(2);
  applyCommand(s, { type: 'signal', signalId: 'F', enabled: true });
  expect(signalAspect(s, 'F')).toBe('diverging');
  expect(signalAspect(s, 'N')).toBe('proceed');
  expect(validateSave(s)).toEqual(s);
});
function oldUnifiedEast(s: GameState) {
  oldFoSignals(s);
  s.network.signals = s.network.signals.filter((sig) => sig.id !== 'SpI');
  s.network.interlockings = s.network.interlockings.filter(
    (box) => box.id !== 'Ai',
  );
  const fo = s.network.interlockings.find((box) => box.id === 'Fo')!;
  fo.point = { x: 1320, y: 375 };
  fo.switchIds = ['W03', 'W04', 'W09', 'W05', 'W06'];
  for (const sig of s.network.signals)
    if (sig.interlockingId === 'Ai') sig.interlockingId = 'Fo';
  delete s.network.signals.find((sig) => sig.id === 'N')!.arms;
  s.network.signals.find((sig) => sig.id === 'F')!.name = 'Einfahrt Ostkopf';
}
it('migriert v11 mit alter durchgehender N-Vorbereitung zu N–F ohne Fahrzeugverschiebung', () => {
  const s = createWorld();
  oldUnifiedEast(s);
  s.preparedRoutes = [buildPreparedRoute(s, 'N', 'g1', 300)];
  const loaded = validateSave({ ...s, version: 11 });
  expect(loaded.version).toBe(20);
  expect(loaded.consists).toEqual(s.consists);
  expect(loaded.preparedRoutes[0].edgeId).toBe('de');
  expect(loaded.preparedRoutes[0].distance).toBe(60);
  expect(loaded.network.signals.find((sig) => sig.id === 'N')?.arms).toBe(1);
  expect(validateSave(loaded)).toEqual(loaded);
});
it('hält die manuelle G8.1 nach Freigabe von N weiterhin vor F und fährt nach Freigabe durch Fo weiter', () => {
  const s = createWorld();
  applyCommand(s, { type: 'requestFreight' });
  const c = s.consists.find((c) => c.id === 'uebergabe')!;
  const until = (done: () => boolean) => {
    for (let i = 0; i < 16000 && !done(); i++) tick(s);
    expect(done(), c.status).toBe(true);
  };
  until(() => !!c.signalWait && c.signalWait.signalId === 'N');
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
  until(() => c.signalWait?.signalId === 'F' && c.target === null);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'de',
    distance: 60,
  });
  expect(c.journey).toBeDefined();
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'switch', switchId: 'W04' });
  applyCommand(s, { type: 'switch', switchId: 'W09' });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'F' });
  applyCommand(s, { type: 'signal', signalId: 'F', enabled: true });
  expect(s.network.signals.find((sig) => sig.id === 'SpO')!.enabled).toBe(
    false,
  );
  until(() => s.freight?.phase === 'clearingWest');
  expect(validateSave(s)).toEqual(s);
});

it('sperrt in keiner Fahrstraße Weichen eines anderen Stellwerks (Fo reicht nicht in Ai)', () => {
  const s = createWorld();
  for (const box of s.network.interlockings) {
    const routes = routeCatalog(s.network, box.id);
    expect(routes.length).toBeGreaterThan(0);
    for (const route of routes) {
      for (const point of route.points)
        expect(box.switchIds, `${route.id}`).toContain(point.switchId);
      // The locked route itself only reserves the box's own points.
      for (const [id, branch] of route.points.map(
        (p) => [p.switchId, p.branch] as const,
      )) {
        const sw = s.network.switches.find((sw) => sw.id === id)!;
        if (sw.active !== branch)
          applyCommand(s, { type: 'switch', switchId: id });
      }
      const prepared = detectRoute(s, route.signalId);
      expect(prepared, route.id).not.toBeNull();
      for (const lock of prepared!.reservation.switches)
        expect(box.switchIds, `${route.id}`).toContain(lock.switchId);
    }
  }
  expect(
    routeCatalog(s.network, 'Fo')
      .filter((r) => ['P', 'P1'].includes(r.signalId))
      .map((r) => r.endSignalId),
  ).toEqual(['SpI', 'SpI']);
});
