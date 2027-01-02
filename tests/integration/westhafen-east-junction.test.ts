import { assignLoad } from '../helpers/freight-orders';
import { it, expect } from 'vitest';
import { freshWesthafen } from '../helpers/stations';
import { tick } from '../../src/simulation/engine';
import { loadingZone } from '../../src/simulation/loading-zones';
import { locate, occupancy } from '../../src/simulation/track';

function check(parallel: boolean) {
  const s = freshWesthafen();
  s.interlockingMode = 'automatic';
  const runs = s.scheduledRuns!;
  const p = runs.find((r) => r.service === 'passenger' && !r.counter)!;
  const express = runs.find((r) => r.service === 'express')!;
  if (parallel) {
    const shift = express.due - p.due;
    express.due -= shift;
    express.arrival -= shift;
    express.departure -= shift;
  }
  if (parallel) s.time = p.due - 1;
  s.paused = false;
  const goods = runs.find((r) => r.service === 'goods')!;
  const wagons = s.consists
    .find((c) => c.id === goods.consistId)!
    .vehicleIds.slice(-2);
  const seen = new Set<string>(),
    completed = new Set<string>(),
    released = new Set<string>();
  let simultaneous = false;
  const edges = ['p1e', 'p2e', 'p5e'];
  const waits = new Set<string>();
  const until = parallel ? p.due + 1600 : 45000;
  const steps = Math.ceil((until - s.time) * 20);
  for (let i = 0; i < steps; i++) {
    tick(s);
    if (i % 10) continue;
    if (!parallel && goods.visit === 2 && !goods.coachId) {
      const group = s.consists.find((c) => c.vehicleIds.includes(wagons[0]))!;
      if (locate(s.network, group.path, group.head).edgeId === 'g5') {
        for (const id of wagons) assignLoad(s, id, 'k2', 'falkenried', 'Kohle');
        group.path = [{ edgeId: 'k3', direction: 1 }];
        group.head = loadingZone(s.network, 'k3').high - 2;
      }
      if (
        group.path[0]?.edgeId === 'k3' &&
        wagons.every((id) => s.vehicles[id].load === 15)
      ) {
        group.path = [{ edgeId: 'g6', direction: 1 }];
        group.head = s.network.edges.g6.geometry.length / 2;
      }
    }
    const parts = occupancy(s).filter((q) => edges.includes(q.edgeId));
    if (
      parts.some((q) => q.edgeId === 'p5e') &&
      parts.some((q) => q.edgeId === 'p1e')
    )
      simultaneous = true;
    for (const q of parts) {
      const r = runs.find((r) => r.consistId === q.consistId)!;
      const edge =
        r.service === 'passenger' || r.service === 'goods'
          ? 'p5e'
          : r.phase === 'arriving'
            ? 'p1e'
            : 'p2e';
      if (q.edgeId !== edge)
        throw Error([s.time, r.number, r.phase, q.edgeId, edge].join(' '));
      seen.add([r.service, r.phase, edge].join(' '));
      if (
        parts.some(
          (a) =>
            a.edgeId === edge &&
            q.consistId !== a.consistId &&
            a.low < q.high &&
            a.high > q.low,
        )
      )
        throw Error('Überlappung');
    }
    for (const r of runs) {
      const c = s.consists.find((c) => c.id === r.consistId)!;
      if (c.status === 'Sicherungshalt') throw Error(String(r.number));
      if (r.waitReason) waits.add(r.number + ' ' + r.waitReason);
      if (r.phase === 'outbound') {
        if (c.offstage !== r.exit) throw Error(String(r.number));
        completed.add(r.service + ' ' + r.exit);
      }
    }
    for (const [id, edge] of [
      ['branch', 'p5e'],
      ['east-in', 'p1e'],
      ['east-out', 'p2e'],
    ]) {
      const b = s.lineBlocks.find((b) => b.id === id)!;
      if (
        [...seen].some((a) => a.endsWith(edge)) &&
        !b.trains.length &&
        !parts.some((q) => q.edgeId === edge) &&
        !s.reservations.some((r) => r.sections.some((q) => q.edgeId === edge))
      )
        released.add(id);
    }
  }
  expect([...waits]).toEqual([]);
  for (const key of [
    'passenger arriving p5e',
    'passenger departing p5e',
    'express arriving p1e',
  ])
    expect(seen).toContain(key);
  expect(released).toContain('branch');
  expect(released).toContain('east-in');
  expect(simultaneous).toBe(true);
  expect(completed).toContain('passenger branch');
  expect(completed).toContain('express west-out');
  if (!parallel) {
    expect(completed).toContain('rapid east-out');
    for (const key of [
      'rapid arriving p1e',
      'rapid departing p2e',
      'goods arriving p5e',
      'goods departing p5e',
    ])
      expect(seen).toContain(key);
    expect(completed).toContain('goods branch');
    expect(released.size).toBe(3);
  }
}
it('Westhafen Ost im Fahrplan', () => check(false), 180000);
it(
  'Gleichzeitige Einfahrt aus Falkenried und Rosenburg',
  () => check(true),
  60000,
);
