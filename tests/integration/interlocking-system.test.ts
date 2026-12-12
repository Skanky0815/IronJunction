import { loadingWorld } from '../../src/test-levels/loading-world';
import { grantOffers } from '../helpers/line-arrival';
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
import { locate } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';

it('konfiguriert Fw und Fo vollständig mit beliebig vielen zugeordneten Stellteilen und dauerhaftem Fahrstraßenkatalog', () => {
  const s = createWorld();
  const switchIds: string[] = [],
    signalIds: string[] = [];
  for (const id of ['Fw', 'Fo', 'Bk', 'Bkw']) {
    const config = interlockingConfiguration(s.network, id)!;
    const blockPost = id === 'Bk' || id === 'Bkw';
    expect(config.box.id).toBe(id);
    expect(config.switches.length > 0).toBe(!blockPost);
    expect(config.signals.length).toBeGreaterThan(0);
    expect(routeCatalog(s.network, id).length > 0).toBe(!blockPost);
    switchIds.push(...config.switches.map((sw) => sw.id));
    signalIds.push(...config.signals.map((sig) => sig.id));
  }
  expect([...switchIds].sort()).toEqual(
    s.network.switches
      .filter((sw) => !sw.hand)
      .map((sw) => sw.id)
      .sort(),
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
it('führt Hs O als eigenes Rangiersignal und N bis zum Bahnhofsgleis', () => {
  const s = createWorld();
  expect(
    s.network.signals.filter((sig) => ['F', 'SpI'].includes(sig.id)),
  ).toHaveLength(0);
  expect(stationForSignal(s.network, 'SpO')?.mainSignalId).toBeUndefined();
  expect(stationGroundSignals(s.network, 'N')).toEqual([]);
  expect(stationGroundSignals(s.network, 'A')).toEqual([]);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpO' });
  expect(signalHasRoute(s, 'SpO')).toBe(true);
  expect(signalHasRoute(s, 'N')).toBe(false);
  applyCommand(s, { type: 'signal', signalId: 'SpO', enabled: true });
  expect(signalAspect(s, 'SpO')).toBe('proceed');
  expect(signalAspect(s, 'N')).toBe('halt');
  expect(validateSave(s)).toEqual(s);
});
it('ordnet N und die Anschlüsse Fo zu, Vn folgt automatisch ohne Fahrstraße', () => {
  const s = createWorld();
  const fo = interlockingConfiguration(s.network, 'Fo')!;
  expect(fo.box.point).toEqual({ x: 1134, y: 362 });
  expect(fo.switches.map((sw) => sw.id)).toEqual([
    'W03',
    'W04',
    'W05',
    'W06',
    'W09',
    'W13',
    'W18',
  ]);
  expect(
    interlockingConfiguration(s.network, 'Fo')!.signals.map((sig) => sig.id),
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

it('sichert die Einfahrt von N über beide Anschlussweichen und zeigt Hp2 beim Abzweig', () => {
  const s = createWorld();
  expect(s.network.signals.find((sig) => sig.id === 'N')?.arms).toBe(2);
  expect(
    routeCatalog(s.network, 'Fo')
      .filter((r) => r.signalId === 'N')
      .map((r) => r.edgeId)
      .sort(),
  ).toEqual(['g0', 'g1', 'g2', 'g3', 'g4']);
  applyCommand(s, { type: 'switch', switchId: 'W05' });
  const entry = detectRoute(s, 'N')!;
  expect(entry.edgeId).toBe('g0');
  expect(entry.reservation.switches.map((sw) => sw.switchId)).toEqual(
    expect.arrayContaining(['W18', 'W13', 'W09', 'W05']),
  );
  expect(entry.reservation.signals.map((sig) => sig.signalId)).toEqual(['N']);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
  expect(signalAspect(s, 'N')).toBe('diverging');
  expect(signalAspect(s, 'SpO')).toBe('halt');
  applyCommand(s, { type: 'switch', switchId: 'W13' });
  expect(s.network.switches.find((sw) => sw.id === 'W13')?.active).toBe('ef');
  expect(validateSave(s)).toEqual(s);
});
it('führt die manuelle G8.1 mit N direkt in Gleis 5', () => {
  const s = loadingWorld();
  applyCommand(s, { type: 'requestFreight' });
  const c = s.consists.find((c) => c.id === 'uebergabe')!;
  const until = (done: () => boolean) => {
    for (let i = 0; i < 40000 && !done(); i++) {
      tick(s);
      grantOffers(s);
    }
    expect(done(), c.status).toBe(true);
  };
  until(() => s.freight?.phase === 'atSignal' && c.target === null);
  for (const switchId of ['W09', 'W04'])
    applyCommand(s, { type: 'switch', switchId });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
  until(() => s.freight?.phase === 'clearingWest');
  expect(locate(s.network, c.path, c.head).edgeId).toBe('g4');
  expect(validateSave(s)).toEqual(s);
});

it('sperrt in keiner Fahrstraße Weichen eines anderen Stellwerks', () => {
  const s = createWorld();
  for (const box of s.network.interlockings) {
    const allowed = [
      ...box.switchIds,
      ...s.network.switches.filter((sw) => sw.hand).map((sw) => sw.id),
    ];
    const routes = routeCatalog(s.network, box.id);
    expect(routes.length > 0).toBe(box.switchIds.length > 0);
    for (const route of routes) {
      for (const point of route.points)
        expect(allowed, `${route.id}`).toContain(point.switchId);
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
        expect(allowed, `${route.id}`).toContain(lock.switchId);
    }
  }
  expect(
    routeCatalog(s.network, 'Fo')
      .filter((r) =>
        [r.signalId, r.partnerSignalId].some((id) =>
          ['P', 'P2'].includes(id ?? ''),
        ),
      )
      .map(
        (r) =>
          `${r.signalId}/${r.partnerSignalId}>${r.endSignalId ?? r.edgeId}`,
      )
      .sort(),
  ).toEqual(['P2/Sp2o>Bk2', 'Sp3o/P>east', 'Sp4o/P>east', 'Sp5o/P>east']);
});
