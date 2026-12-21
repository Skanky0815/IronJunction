import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { afterEach, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate, occupancy } from '../../src/simulation/track';
import {
  portalById,
  portalIssues,
  withinZone,
} from '../../src/simulation/portals';
import { lineIssues } from '../../src/simulation/world-lines';
import { passengerMoves } from '../../src/simulation/station-moves';
import { levelData } from '../../src/levels/catalog';
const links = levelData('falkenried').links;
const original = links.connections;
const plan = levelData('falkenried').interlocking!;
const limits = plan.handLimits;

afterEach(() => {
  links.connections = original;
  plan.handLimits = limits;
});

function parkT3(s: GameState) {
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
}

function withNorthPortal() {
  const s = createWorld();
  const { network } = s;
  network.stopMarkers = network.stopMarkers.filter((m) => m.id !== 'Sh-mine');
  plan.handLimits = { ...limits };
  delete plan.handLimits.mineLead;
  delete network.edges.mine.shuntOnly;
  delete network.edges.mineLead.shuntOnly;
  network.lines.push({
    id: 'north',
    name: 'Strecke Nordbahn',
    interlockingId: 'Fo',
    homeSignal: 'SpM',
    edges: ['mineLead', 'mine'],
  });
  network.portals.push({
    id: 'north',
    name: 'Streckenende Nordbahn',
    position: {
      edgeId: 'mine',
      distance: network.edges.mine.geometry.length,
      direction: 1,
    },
    zone: 150,
    lineId: 'north',
    link: { kind: 'virtual', neighbourId: 'lindenau' },
  });
  network.stopMarkers.push({
    id: 'H-north',
    kind: 'stop',
    platform: false,
    name: 'Streckengrenze Nordbahn',
    board: false,
    position: {
      edgeId: 'mine',
      distance: network.edges.mine.geometry.length - 20,
      direction: 1,
    },
  });
  const north: GameState['lineBlocks'][number] = {
    id: 'north',
    direction: 'inbound',
    trains: [],
    offers: [],
    requests: [],
    accepted: [],
    arrivals: [],
  };
  s.lineBlocks = [...s.lineBlocks, north].sort((a, b) =>
    a.id.localeCompare(b.id),
  );
  links.connections = [
    ...original,
    {
      ...original.find((c) => c.line.id === 'east')!,
      line: network.lines.at(-1)!,
      edge: 'mine',
      services: ['passenger'],
    },
  ];
  parkT3(s);
  return s;
}

function zoneKept(s: GameState) {
  for (const c of s.consists.filter((c) => c.offstage)) {
    const portal = portalById(s.network, c.offstage!);
    const parts = occupancy({
      ...s,
      consists: [{ ...c, offstage: undefined }],
    });
    for (const part of parts) expect(withinZone(portal, part)).toBe(true);
  }
}

it('nimmt ein drittes Portal Nord allein über die Netzdaten auf', () => {
  const s = withNorthPortal();
  const ids = s.network.lines.map((l) => l.id);
  expect(portalIssues(s.network, ids)).toEqual([]);
  expect(lineIssues(s.network)).toEqual([]);
  const moves = passengerMoves(s.network, 'westbound');
  expect(moves[0]).toEqual({
    passes: ['mine', 'mineLead'],
    stand: ['mineLead'],
  });
  expect(moves[1].passes).toEqual(['mineLead', 'ef', 'de', 'g1e', 'g0']);
  expect(moves[2].passes).toEqual(['g0', 'g1x', 'g1w', 'west', 'lead']);
});

it('fährt einen Personenzug von Nord nach Westhafen und zurück ohne Codeänderung', () => {
  const s = withNorthPortal();
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 900 });
  const c = s.consists.find((x) => x.id === s.passenger!.consistId)!;
  expect(c.offstage).toBe('north');
  const edges = new Set<string>();
  for (let i = 0; i < 80000 && s.passenger!.completedVisits < 2; i++) {
    tick(s);
    if (!c.offstage) edges.add(locate(s.network, c.path, c.head).edgeId);
    if (i % 500 === 0) zoneKept(s);
  }
  expect(s.passenger!.completedVisits).toBeGreaterThanOrEqual(2);
  expect(s.passenger!.stops).toBeGreaterThanOrEqual(2);
  expect(edges.has('mine')).toBe(true);
  expect(edges.has('lead')).toBe(true);
  expect(edges.has('approachEast')).toBe(false);
});
