import { routeOperator } from '../../src/simulation/interlocking';
import { it, expect } from 'vitest';
import { startStation } from '../../src/simulation/district';
import {
  routeCatalog,
  detectRoute,
} from '../../src/simulation/detected-routes';
import { validateSave } from '../../src/persistence/save';
import { applyCommand, tick } from '../../src/simulation/engine';
import { switchLockReason } from '../../src/simulation/signalling';
import { routeEndDistance } from '../../src/simulation/industry-stop';

it.each(['westhafen', 'kleinwalde', 'falkenried'] as const)(
  'sperrt, speichert und löst die Einfahrt in %s',
  (id) => {
    const s = startStation(id);
    expect(s.interlockingMode).toBe('manual');
    const route = detectRoute(s, 'A')!;
    expect(route).toBeTruthy();
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
    expect(s.preparedRoutes, s.events.at(-1)?.message).toHaveLength(1);
    const saved = validateSave(s);
    const point = route.reservation.switches[0];
    expect(switchLockReason(saved, point.switchId)).toBeTruthy();
    applyCommand(saved, { type: 'releasePreparedRoute', routeId: route.id });
    expect(saved.preparedRoutes).toHaveLength(0);
    s.preparedRoutes[0].distance += 1;
    expect(() => validateSave(s)).toThrow();
  },
);
it('endet beim Rangieren in Westhafen vor den Handweichen', () => {
  const s = startStation('westhafen', false);
  s.interlockingMode = 'manual';
  const n = s.network;
  const west = routeCatalog(n, 'Gw');
  const east = routeCatalog(n, 'Wo');
  for (const [routes, signalId, edgeId] of [
    [west, 'SpG1w', 'hz2'],
    [west, 'SpG1w', 'bwz'],
    [east, 'Sp3o', 'rw'],
    [east, 'Sp4o', 'rw'],
  ] as const) {
    const route = routes.find(
      (r) => r.signalId === signalId && r.edgeId === edgeId,
    )!;
    expect(route, signalId + ' > ' + edgeId).toBeTruthy();
    expect(route.partnerSignalId).toBeUndefined();
    expect(route.distance).toBe(routeEndDistance(n, { edgeId, direction: 1 }));
    for (const point of route.points) {
      const sw = n.switches.find((x) => x.id === point.switchId)!;
      expect(sw.hand).toBeFalsy();
      sw.active = point.branch;
    }
    expect(detectRoute(s, signalId)?.edgeId).toBe(edgeId);
  }
  expect(west.some((r) => ['shed', 'coal'].includes(r.edgeId))).toBe(false);
  expect(
    west.find((r) => r.signalId === 'SpG1w' && r.edgeId === 'gx')
      ?.partnerSignalId,
  ).toBe('R');
});
it('prüft die Reservierung während der Westhafener Einfahrt', () => {
  const s = startStation('westhafen');
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  const run = s.scheduledRuns![0];
  s.time = run.due - 1;
  s.paused = false;
  for (
    let i = 0;
    i < 24000 && !s.reservations.some((r) => r.phase === 'active');
    i++
  )
    tick(s);
  expect(s.reservations.some((r) => r.phase === 'active')).toBe(true);
  expect(validateSave(s).reservations).toEqual(s.reservations);
  const c = s.consists.find((c) => c.id === run.consistId)!;
  expect(routeOperator(s, c)).toBe(false);
  s.interlockingMode = 'manual';
  expect(routeOperator(s, c)).toBe(true);
});

it('lässt eine belegte Zufahrt in Falkenried gesperrt für neue Fahrstraßen', () => {
  const s = startStation('falkenried', false);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  expect(s.preparedRoutes).toHaveLength(0);
  expect(s.events.at(-1)?.message).toContain('belegt');
});

it('erkennt die Ausfahrt unabhängig von der Orientierung der Streckenkante', () => {
  const s = startStation('kleinwalde', false);
  const n = s.network;
  n.lines[0].running = 'outbound';
  expect(routeCatalog(n, 'Kwf').some((x) => x.signalId === 'P')).toBe(true);
  expect(detectRoute(s, 'P')?.edgeId).toBe('line');
  n.lines[0].running = 'inbound';
  expect(routeCatalog(n, 'Kwf').some((x) => x.signalId === 'P')).toBe(false);
  expect(detectRoute(s, 'P')).toBeNull();
});

it('führt P3 und P4 über den Abzweig nach Falkenried über den gemeinsamen Ostkopf', () => {
  const s = startStation('westhafen');
  const n = s.network;
  const inbound = routeCatalog(n, 'Ao');
  const outbound = routeCatalog(n, 'Wo');
  for (const track of ['p3', 'p4']) {
    const branch = inbound.find((r) => r.signalId === 'C' && r.edgeId === 'p5');
    const entry = outbound.find(
      (r) => r.signalId === 'L' && r.edgeId === track,
    );
    expect(branch?.endSignalId).toBe('L');
    const exit = outbound.find(
      (r) => r.signalId === track.toUpperCase() && r.edgeId === 'p5',
    );
    const cover = inbound.find((r) => r.signalId === 'D3');
    expect(exit?.endSignalId, track).toBe('D3');
    expect(cover?.edgeId).toBe('p5e');
    for (const legs of [
      [...branch!.path, ...entry!.path],
      [...exit!.path, ...cover!.path],
    ]) {
      const path = legs.map((l) => l.edgeId);
      expect(path).toContain('p5');
      expect(path).toContain('p2o2');
      expect(path).toContain('p5m');
      expect(
        path.some((id) => ['p1e', 'p2e', 'p1', 'p2', 'gu'].includes(id)),
      ).toBe(false);
    }
  }
  const branch = s.lineBlocks.filter((l) => l.id === 'branch');
  expect(branch).toHaveLength(1);
  for (const r of s.scheduledRuns!) {
    if (r.service === 'passenger') expect(r.exit).toBe('branch');
    if (r.service === 'goods') expect(r.entry).toBe('branch');
    if (r.service === 'rapid' || r.service === 'express')
      expect(r.entry).toBe('east-in');
  }
  expect(validateSave(s).lineBlocks).toEqual(s.lineBlocks);
}, 30000);
