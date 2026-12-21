import { describe, expect, it } from 'vitest';
import type { GameState, ThroughServiceId } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { applyCommand, tick } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import { occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';

function station(blocked: Record<string, string[]>) {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  const template = s.consists.find((c) => c.id === 'c2')!;
  s.consists = s.consists.filter((c) => !['c2', 'c3'].includes(c.id));
  for (const [edgeId, vehicleIds] of Object.entries(blocked))
    s.consists.push({
      ...structuredClone(template),
      id: `park-${edgeId}`,
      vehicleIds,
      path: [{ edgeId, direction: 1 }],
      head: s.network.edges[edgeId].geometry.length / 2 + 20,
      target: null,
      status: 'Abgestellt',
    });
  return s;
}

function train(s: GameState, service: ThroughServiceId) {
  return s.consists.find((c) => c.id === s[service]!.consistId)!;
}

function onlyOn(s: GameState, service: ThroughServiceId, edgeId: string) {
  return occupancy(s)
    .filter((o) => o.consistId === train(s, service).id)
    .every((o) => o.edgeId === edgeId);
}

function refugeVisit(s: GameState, service: ThroughServiceId, visit: number) {
  runUntil(s, (s) => s[service]!.phase === 'overtaking', 40000);
  const t = s[service]!;
  expect(t.siding).toBe('g3');
  expect(t.awaitService).toBeNull();
  expect(onlyOn(s, service, 'g3')).toBe(true);
  expect(train(s, service).status).toBe('Wartet auf Ausfahrt');
  expect(validateSave(structuredClone(s))).toEqual(s);
  runUntil(s, (s) => s[service]!.completedVisits === visit, 40000);
  expect(s[service]!.overtakes).toBe(0);
}

const BLOCKED = {
  g1: ['wagen-01', 'wagen-02', 'wagen-03'],
  g2: ['wagen-04', 'wagen-05', 'wagen-06'],
};

describe('Durchgangszüge auf Ausweichgleisen', () => {
  it('lässt den S bei belegter Durchfahrt in beiden Richtungen ins nächste freie Übergabegleis', () => {
    const s = station(BLOCKED);
    configureThrough(s, 'rapid', true, 1800);
    const first = s.rapid!.direction;
    refugeVisit(s, 'rapid', 1);
    expect(s.rapid!.direction).not.toBe(first);
    refugeVisit(s, 'rapid', 2);
  });

  it('lässt den Militärsonderzug auf ein freies Übergabegleis einfahren', () => {
    const s = station(BLOCKED);
    configureThrough(s, 'special', true, 3600);
    s.special!.nextDue = s.time;
    refugeVisit(s, 'special', 1);
  });

  it('weicht auch mit dem Dg auf ein freies Übergabegleis aus', () => {
    const s = station(BLOCKED);
    configureThrough(s, 'goods', true, 1800);
    refugeVisit(s, 'goods', 1);
  });

  it('wartet ohne freies Ausweichgleis beim Nachbarn und fährt nach Räumung weiter', () => {
    const s = station({
      g1: ['wagen-01', 'wagen-02'],
      g2: ['wagen-03', 'wagen-04'],
      g3: ['wagen-05'],
      g4: ['wagen-06'],
    });
    configureThrough(s, 'rapid', true, 1800);
    const c = train(s, 'rapid');
    s.rapid!.nextDue = s.time;
    for (let i = 0; i < 6000; i++) tick(s);
    expect(s.rapid!.siding).toBeNull();
    expect(s.rapid!.waitReason).toContain('belegt');
    expect(c.offstage).toBeTruthy();
    expect(s.lineBlocks.flatMap((l) => l.trains)).toEqual([]);
    const parked = s.consists.find((x) => x.id === 'park-g1')!;
    parked.path = [{ edgeId: 'goodsShed', direction: 1 }];
    parked.head = s.network.edges.goodsShed.geometry.length - 35;
    runUntil(s, (state) => state.rapid!.completedVisits === 1, 60000);
  });

  it('fährt bei freier Durchfahrt weiter ohne Ausweichgleis', () => {
    const s = station({
      g2: ['wagen-01', 'wagen-02', 'wagen-03'],
      g3: ['wagen-04', 'wagen-05', 'wagen-06'],
    });
    configureThrough(s, 'rapid', true, 1800);
    runUntil(s, (s) => s.rapid!.phase === 'passing', 40000);
    expect(s.rapid!.siding).toBeNull();
  });
});
