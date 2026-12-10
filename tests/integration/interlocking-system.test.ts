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

it('konfiguriert Fw, Fo und Ai vollständig mit beliebig vielen zugeordneten Stellteilen und dauerhaftem Fahrstraßenkatalog', () => {
  const s = createWorld();
  const switchIds: string[] = [],
    signalIds: string[] = [];
  for (const id of ['Fw', 'Fo', 'Ai', 'Bk', 'Bkw']) {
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
it('verknüpft F/SpO ausdrücklich statt über räumliche Nähe und führt SpW und A unabhängig', () => {
  const s = createWorld();
  expect(stationForSignal(s.network, 'SpW')?.mainSignalId).toBeUndefined();
  expect(stationGroundSignals(s.network, 'A')).toEqual([]);
  expect(stationGroundSignals(s.network, 'F').map((sig) => sig.id)).toEqual([
    'SpO',
  ]);
  expect(stationGroundSignals(s.network, 'P')).toEqual([]);
  s.network.signals.find((sig) => sig.id === 'SpO')!.position.distance -= 10;
  expect(stationGroundSignals(s.network, 'F').map((sig) => sig.id)).toEqual([
    'SpO',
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
  expect(fo.switches.map((sw) => sw.id)).toEqual([
    'W18',
    'W09',
    'W13',
    'W03',
    'W04',
  ]);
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

it('sichert N bis F unabhängig von W04 und lässt N nie Hp2 anzeigen', () => {
  const s = createWorld();
  const n = detectRoute(s, 'N')!;
  expect(n.edgeId).toBe('de');
  expect(n.distance).toBe(65);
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
  applyCommand(s, { type: 'signal', signalId: 'SpO', enabled: true });
  applyCommand(s, { type: 'signal', signalId: 'F', enabled: true });
  expect(signalAspect(s, 'F')).toBe('diverging');
  expect(signalAspect(s, 'N')).toBe('proceed');
  expect(validateSave(s)).toEqual(s);
});
it('hält die manuelle G8.1 nach Freigabe von N weiterhin vor F und fährt nach Freigabe durch Fo weiter', () => {
  const s = createWorld();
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
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
  until(
    () =>
      locate(s.network, c.path, c.head).edgeId === 'de' && c.target === null,
  );
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'de',
    distance: 65,
  });
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'switch', switchId: 'W04' });
  applyCommand(s, { type: 'switch', switchId: 'W09' });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'F' });
  applyCommand(s, { type: 'signal', signalId: 'SpO', enabled: true });
  applyCommand(s, { type: 'signal', signalId: 'F', enabled: true });
  expect(s.network.signals.find((sig) => sig.id === 'SpO')!.enabled).toBe(true);
  until(() => s.freight?.phase === 'clearingWest');
  expect(validateSave(s)).toEqual(s);
});

it('sperrt in keiner Fahrstraße Weichen eines anderen Stellwerks (Fo reicht nicht in Ai)', () => {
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
      .map((r) => `${r.signalId}/${r.partnerSignalId}>${r.endSignalId}`)
      .sort(),
  ).toEqual(['P2/Sp2o>SpI', 'Sp3o/P>SpI', 'Sp4o/P>SpI', 'Sp5o/P>SpI']);
});
