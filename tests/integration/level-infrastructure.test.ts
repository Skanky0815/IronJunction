import {
  workshopGoal,
  inWorkshopSpan,
} from '../../src/simulation/workshop-goal';
import { serviceStepFor } from '../../src/simulation/service-sites';
import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import {
  platformStop,
  runAroundStop,
} from '../../src/simulation/station-stops';
import { blockShortLabel } from '../../src/simulation/labels';
import { depot, workshopPlaces } from '../../src/simulation/level-depot';
import {
  alignTable,
  turnTable,
  tickTable,
} from '../../src/simulation/turntable';
import { levelNetwork, type EdgePlan } from '../../src/simulation/level-kit';
import { networkState } from '../../src/simulation/world';
import { addRoundhouse } from '../../src/simulation/roundhouse-tracks';
import { validateTable } from '../../src/persistence/save-district';
import { treatment, type TablePlan } from '../../src/levels/depot';
import { transitions } from '../../src/simulation/track';

it('liest Kurzbezeichnung, Bahnsteig und Umfahrhalt aus dem örtlichen Netz', () => {
  const f = startStation('falkenried').network,
    w = startStation('westhafen').network,
    k = startStation('kleinwalde').network;
  const block = {
    id: 'block-g1',
    name: '',
    kind: 'track' as const,
    ranges: [{ edgeId: 'g1', low: 0, high: 10 }],
    signalIds: [],
  };
  expect(blockShortLabel(f, block, [])).toBe('Gl2');
  expect(blockShortLabel(w, block, [])).toBe('G1');
  expect(platformStop(k, 1).edgeId).toBe('platform');
  expect(platformStop(w, -1).edgeId).toBe('p1');
  expect(platformStop(w, 1).edgeId).toBe('p2');
  expect(platformStop(f, 1).edgeId).toBe('g0');
  expect(runAroundStop(f).edgeId).toBe('g1');
  expect(runAroundStop(w)).toEqual({
    edgeId: 'u1',
    distance: w.edges.u1.geometry.length / 2,
  });
  expect(() => runAroundStop(k)).toThrow(/Umfahrhalt/);
}, 30000);
function seven() {
  const plan: TablePlan = {
    edge: 'bridge',
    entryNode: 'entry',
    rotorA: 'a',
    rotorB: 'b',
    radius: 14,
    speed: 0.1,
    standLength: 45,
    bays: Array.from({ length: 7 }, (_, i) => ({
      stall: i + 1,
      markedLength: 24,
      serviceLength: 34,
      stopFromEnd: 9,
      node: 'port' + i,
      track: 'track' + i,
      angle: (i - 3) * 0.2,
    })),
  };
  const yard = { nodes: { entry: { x: 14, y: 0 } }, edges: [] as EdgePlan[] };
  addRoundhouse(yard, plan);
  const n = levelNetwork(yard.nodes, yard.edges);
  n.isolatedDepot = { service: treatment, table: plan };
  const s = networkState(n, {}, []);
  alignTable(n, 0, true);
  s.turntable = { angle: 0, target: 0 };
  return s;
}
it('verriegelt sieben Stände mit abweichenden Anschlussnamen und Radius', () => {
  const s = seven(),
    n = s.network;
  expect(workshopPlaces(s)).toBe(7);
  expect(n.edges.bridge.geometry.length).toBeCloseTo(28);
  expect(n.edges.bridge.from).toBe('entry');
  turnTable(s, { stall: 7 });
  tickTable(s, 1);
  expect(n.edges.bridge.from).toBe('a');
  expect(n.edges.bridge.to).toBe('b');
  expect(() => validateTable(s, seven())).not.toThrow();
  tickTable(s, 10);
  expect(transitions(n, { edgeId: 'bridge', direction: 1 })).toEqual([
    { edgeId: 'track6', direction: 1 },
  ]);
  expect(() => turnTable(s, { stall: 8 })).toThrow(/Stand/);
  s.turntable!.target = 0.15;
  expect(() => validateTable(s, seven())).toThrow(/Drehscheibe/);
});
it('erzeugt aus dem Gleisnamen allein kein Bw', () => {
  const n = seven().network;
  delete n.isolatedDepot;
  n.edges.shed = n.edges.bridge;
  expect(depot(n)).toBeNull();
});

it('liest Markierung, Fahrziel und Standnummer unabhängig vom Gleisnamen', () => {
  const s = seven(),
    n = s.network;
  const bay = depot(n)!.table!.bays[2];
  bay.stopFromEnd = 6;
  bay.markedLength = 18;
  expect(workshopGoal(n, bay.track)?.distance).toBeCloseTo(39);
  expect(inWorkshopSpan(n, bay.track, 26)).toBe(false);
  expect(inWorkshopSpan(n, bay.track, 28)).toBe(true);
  expect(serviceStepFor(n, 'repair', bay.track)?.label).toBe(
    'Lokschuppen · Stand 3',
  );
  bay.stopFromEnd = 25;
  expect(workshopGoal(n, bay.track)).toBeNull();
  expect(serviceStepFor(n, 'repair', bay.track)).toBeNull();
  expect(workshopPlaces(s)).toBe(6);
});
