import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { locate, occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { returnFormation } from '../../src/simulation/transfer-formation';
import { consistsAt } from '../../src/simulation/neighbour-stock';
import { DAY } from '../../src/simulation/service-day';

const TRACKS = ['g2', 'g3', 'g4'];
const HOUR = 3600;

function run(s: GameState, until: () => boolean, limit = 80000) {
  for (let i = 0; i < limit && !until(); i++) tick(s);
}
const lok = (s: GameState) =>
  s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
const trip = (s: GameState) => s.transfers.trips[0];
const front = (s: GameState) => locate(s.network, lok(s).path, lok(s).head);

function returning(mode: 'automatic' | 'manual') {
  const s = loadingWorld();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'departTransfer',
    consistId: lok(s).id,
    neighbourId: 'westhafen',
  });
  run(s, () => trip(s)?.phase === 'arrived', 200000);
  const wagonIds = consistsAt(s, 'westhafen')
    .flatMap((c) => c.vehicleIds)
    .filter((id) => s.vehicles[id].cargo === 'Seefisch');
  expect(wagonIds).toHaveLength(1);
  expect(s.vehicles[wagonIds[0]].load).toBe(15);
  applyCommand(s, {
    type: 'returnTransfer',
    locomotiveId: 'lok-01',
    wagonIds,
    formation: {
      ...returnFormation(s, trip(s), wagonIds),
      acceptViolations: true,
    },
  });
  applyCommand(s, { type: 'interlockingMode', mode });
  return s;
}

function park(s: GameState, wagonId: string, edgeId: string) {
  const c = s.consists.find((c) => c.vehicleIds.includes(wagonId))!;
  c.vehicleIds = c.vehicleIds.filter((id) => id !== wagonId);
  s.consists = s.consists.filter((x) => x.vehicleIds.length);
  const length = s.network.edges[edgeId].geometry.length;
  s.consists.push({
    ...c,
    id: `park-${wagonId}`,
    vehicleIds: [wagonId],
    path: [{ edgeId, direction: 1 }],
    head: length / 2,
    target: null,
    status: 'Abgestellt',
  });
  return s.consists.at(-1)!;
}

const fill = (s: GameState) =>
  TRACKS.forEach((edge, i) => park(s, `wagen-0${i + 1}`, edge));

function cargo(s: GameState) {
  const c = lok(s);
  return {
    ids: c.vehicleIds,
    loads: c.vehicleIds.map((id) => s.vehicles[id].load),
    orders: s.orders.filter((o) => c.vehicleIds.includes(o.vehicleId)),
  };
}

function noOverlaps(s: GameState) {
  const parts = occupancy(s);
  for (const a of parts)
    for (const b of parts)
      if (a !== b && a.consistId !== b.consistId && a.edgeId === b.edgeId)
        expect(a.high <= b.low + 1e-6 || b.high <= a.low + 1e-6).toBe(true);
}

function clearance(s: GameState) {
  const before = cargo(s);
  const fees = s.ledger.entries.length;
  const day = Math.floor(s.time / DAY);
  applyCommand(s, { type: 'emergencyClearance' });
  expect(s.time).toBe((day + 1) * DAY + 8 * HOUR);
  expect(cargo(s)).toEqual(before);
  expect(s.ledger.entries.slice(fees).map((e) => e.category)).not.toContain(
    'Übergaben',
  );
  noOverlaps(s);
  return before;
}

describe('Noträumung setzt eigene Rückkehrer um', () => {
  it('stellt einen Rückkehrer von der Außenstrecke auf ein freies Übergabegleis', () => {
    const s = returning('automatic');
    expect(trip(s).phase).toBe('returning');
    const before = clearance(s);
    expect(lok(s).offstage).toBeUndefined();
    expect(TRACKS).toContain(front(s).edgeId);
    tick(s);
    expect(s.transfers.trips).toHaveLength(0);
    expect(lok(s).status).toBe('Ziel erreicht');
    const loaded = validateSave(JSON.parse(JSON.stringify(s)));
    expect(cargo(loaded)).toEqual(before);
  });

  it('setzt auch einen bereits einfahrenden Rückkehrer um', () => {
    const s = returning('automatic');
    run(s, () => trip(s)?.phase === 'entering');
    for (let i = 0; i < 200; i++) tick(s);
    expect(lok(s).speed).toBeGreaterThan(0);
    clearance(s);
    expect(TRACKS).toContain(front(s).edgeId);
    expect(lok(s).speed).toBe(0);
  });

  it('stellt ihn ohne freies Übergabegleis vor das Einfahrsignal', () => {
    const s = returning('manual');
    fill(s);
    const before = clearance(s);
    expect([...TRACKS, 'g0', 'g1']).not.toContain(front(s).edgeId);
    expect(lok(s).offstage).toBeUndefined();
    tick(s);
    expect(trip(s).phase).toBe('entering');
    expect(lok(s).train).toEqual(trip(s).train);
    expect(lok(s).status).toMatch(/^Wartet vor Signal/);
    const loaded = validateSave(JSON.parse(JSON.stringify(s)));
    expect(cargo(loaded)).toEqual(before);
  });

  it('wartet im automatischen Stellwerk vor dem Signal und fährt später ein', () => {
    const s = returning('automatic');
    fill(s);
    clearance(s);
    tick(s);
    expect(trip(s).phase).toBe('entering');
    const freed = s.consists.find((c) => c.id === 'park-wagen-03')!;
    freed.path = [{ edgeId: 'saw', direction: 1 }];
    freed.head = s.network.edges.saw.geometry.length - 20;
    run(s, () => !s.transfers.trips.length);
    expect(front(s).edgeId).toBe('g4');
  });

  it('lässt ihn auf der Strecke warten, wenn auch der Halt vor dem Signal belegt ist', () => {
    const s = returning('automatic');
    fill(s);
    const probe = structuredClone(s);
    clearance(probe);
    const blocker = park(s, 'wagen-04', front(probe).edgeId);
    blocker.path = lok(probe).path;
    blocker.head = lok(probe).head;
    clearance(s);
    expect(lok(s).offstage).toBeTruthy();
    expect(trip(s).phase).toBe('returning');
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
});
