import { transitions } from '../../src/simulation/track';
import {
  makeReservation,
  switchLockReason,
} from '../../src/simulation/signalling';
import { preparedVehicle } from '../../src/simulation/prepared-routes';
import type { Leg } from '../../src/shared/types';
import { it, expect } from 'vitest';
import { stationKeys } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import {
  routeCatalog,
  detectRoute,
} from '../../src/simulation/detected-routes';
import { signalName } from '../../src/shared/signal-labels';

it.each(stationKeys)(
  'prüft Signalbezeichnungen, Weichenzuordnung und alle angebotenen Fahrwege in %s',
  (id) => {
    const s = startStation(id, false);
    s.interlockingMode = 'manual';
    const n = s.network;
    const routes = n.interlockings
      .flatMap((b) => routeCatalog(n, b.id))
      .flatMap((r) => (r.shuntRoute ? [r, r.shuntRoute] : [r]));
    const names = n.signals.map((a) => signalName(n, a.id));
    expect(new Set(names).size).toBe(names.length);
    for (const a of n.signals) {
      expect(a.name.trim(), a.id).toBeTruthy();
      if (a.kind === 'distant' || a.blockPost) continue;
      expect(
        routes.some((r) => r.signalId === a.id || r.partnerSignalId === a.id),
        a.id,
      ).toBe(true);
    }
    for (const w of n.switches.filter((w) => !w.hand)) {
      expect(
        n.interlockings.filter((b) => b.switchIds.includes(w.id)),
        w.id,
      ).toHaveLength(1);
      expect(
        routes.some((r) => r.points.some((p) => p.switchId === w.id)),
        w.id,
      ).toBe(true);
    }
    s.consists = [];
    const initial = n.switches.map((w) => w.active);
    for (const r of routes) {
      n.switches.forEach((w, i) => (w.active = initial[i]));
      for (const p of r.points)
        n.switches.find((w) => w.id === p.switchId)!.active = p.branch;
      const found = detectRoute(s, r.signalId);
      expect(found?.edgeId, r.id).toBe(r.edgeId);
      expect(found?.distance, r.id).toBeCloseTo(r.distance, 5);
      expect(found?.path, r.id).toEqual(r.path);
      for (const p of r.points)
        expect(
          found!.reservation.switches.some(
            (w) => w.switchId === p.switchId && w.branch === p.branch,
          ),
          r.id,
        ).toBe(true);
    }
  },
  60000,
);
it('sichert beide Zufahrten vor der Verzweigung zum Bw und zum Hafen', () => {
  const n = startStation('westhafen', false).network;
  const routes = routeCatalog(n, 'Gw');
  for (const signal of ['R', 'Rn'])
    expect(
      routes.some((r) => r.partnerSignalId === signal && r.edgeId === 'gx'),
    ).toBe(true);
  expect(routeCatalog(n, 'Aw').find((r) => r.signalId === 'D1')?.edgeId).toBe(
    'p1w',
  );
  for (const signal of ['S', 'Sn']) {
    const targets = routeCatalog(n, 'Go')
      .filter((r) => r.signalId === signal)
      .map((r) => r.edgeId);
    expect(targets).toEqual(['p5e']);
  }
  for (const [signal, edge] of [
    ['SpBw', 'bwz'],
    ['SpKai', 'hz2'],
  ]) {
    const exits = routes.filter((r) => r.signalId === signal);
    expect(exits.map((r) => r.edgeId).sort()).toEqual([
      'g1',
      'g2',
      'g3',
      'g4',
      'g5',
      'g6',
    ]);
    for (const r of exits) {
      expect(r.path.slice(0, 2).map((p) => p.edgeId)).toEqual([edge, 'hz']);
      expect(r.points.some((p) => p.branch === edge)).toBe(true);
    }
  }
}, 30000);

it.each(stationKeys)(
  'verriegelt beide Äste jeder Stellwerksweiche beim Rangieren in %s',
  (id) => {
    const s = startStation(id, false);
    const n = s.network;
    for (const w of n.switches.filter((w) => !w.hand)) {
      const stem = n.edges[w.stem];
      const leg: Leg = {
        edgeId: w.stem,
        direction: stem.to === w.nodeId ? 1 : -1,
      };
      for (const branch of w.branches) {
        w.active = branch;
        const next = transitions(n, leg);
        expect(
          next.map((l) => l.edgeId),
          w.id,
        ).toEqual([branch]);
        const c = preparedVehicle(
          s,
          n.signals.find((a) => !a.blockPost && a.kind !== 'distant')!.id,
        );
        c.path = [leg, ...next];
        c.movementMode = 'shunt';
        c.head = stem.geometry.length - 1;
        c.target = c.head + 2;
        const reservation = makeReservation(s, c, c.head);
        expect(reservation.switches, w.id).toContainEqual(
          expect.objectContaining({ switchId: w.id, branch }),
        );
        s.reservations = [reservation];
        expect(switchLockReason(s, w.id)).toMatch(/Fahrstraße/);
        s.reservations = [];
      }
    }
  },
  30000,
);
