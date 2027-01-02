import { passengerSiding } from '../../src/simulation/passenger-storage';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import {
  buildTestLevel,
  isTestLevel,
  testLevels,
} from '../../src/test-levels/levels';
import { geometryIssues } from '../../src/simulation/trackwork';
import { testLevelTitles } from '../../src/test-levels/catalog';
import { vehiclePoses } from '../../src/simulation/track';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import { applyCommand } from '../../src/simulation/engine';
import { runUntil } from '../helpers/scenario';
import { failures } from '../helpers/failures';
import { cargoReason } from '../../src/simulation/cargo';
import type { GameState } from '../../src/shared/types';

vi.mock('../../src/simulation/world', async (importOriginal) => {
  const { cachedWorld } = await import('../helpers/cached-world');
  return cachedWorld(await importOriginal());
});

const ids = testLevels().map((level) => level.id);
const built = new Map<string, GameState>();
const buildErrors: string[] = [];
const levelState = (id: string) => built.get(id)!;
const eachLevel = (check: (id: string) => void) =>
  failures([...built.keys()], (id) => id, check);

beforeAll(() => {
  buildErrors.push(
    ...failures(
      ids,
      (id) => id,
      (id) => built.set(id, buildTestLevel(id)),
    ),
  );
}, 600_000);

function checkPlacement(id: string) {
  const s = levelState(id);
  const placed = s.consists.flatMap((c) => c.vehicleIds);
  expect(placed.toSorted()).toEqual(Object.keys(s.vehicles).toSorted());
  for (const pose of vehiclePoses(s)) {
    const edge = s.network.edges[pose.edgeId],
      half = s.vehicles[pose.id].length / 2;
    const parkedAtNeighbour = s.transfers.parkedWagons.some(
      (wagon) => wagon.vehicleId === pose.id,
    );
    const returningFromLindenau =
      ['e2e-rueckfahrt', 'nachbarbetrieb-vorschau'].includes(id) &&
      (['lok-01', 'formation-pwg'].includes(pose.id) ||
        pose.id.startsWith('abholung-'));
    const waitingService =
      id.startsWith('lokschaden-') &&
      s.consists
        .find((c) => c.id === pose.consistId)!
        .status.startsWith('Bereit · ');
    const pending = s.scheduledRuns?.find(
      (run) => run.consistId === pose.consistId && run.phase === 'scheduled',
    );
    const staged = pending && passengerSiding(s, pending) && pending.coachId;
    const inbound = s.transfers.trips.find(
      (t) =>
        t.consistId === pose.consistId &&
        t.phase === 'returning' &&
        t.train.category === 'Dg',
    );
    const entry = inbound?.portalId ?? (!staged && pending?.entry);
    if (entry) {
      const train = s.consists.find((c) => c.id === pose.consistId)!;
      expect(train.offstage).toBe(entry);
      expect(pose.edgeId).toBe(
        s.network.portals.find((portal) => portal.id === entry)!.position
          .edgeId,
      );
    }
    expect(pose.offstage, pose.id).toBe(
      parkedAtNeighbour || returningFromLindenau || waitingService || !!entry,
    );
    expect(pose.distance - half, pose.id).toBeGreaterThanOrEqual(0);
    expect(pose.distance + half, pose.id).toBeLessThanOrEqual(
      edge.geometry.length,
    );
  }
}

describe('test levels', () => {
  it('builds every level', () => {
    expect(buildErrors).toEqual([]);
    expect(built.size).toBe(ids.length);
  });

  it('keeps track geometry consistent in every level', () => {
    const issues = eachLevel((id) => {
      const network = levelState(id).network;
      expect(
        geometryIssues(network).filter((issue) => !issue.includes('Radius')),
      ).toEqual([]);
      for (const edge of Object.values(network.edges))
        expect(edge.geometry.minRadius ?? Infinity, edge.id).toBeGreaterThan(
          99.5,
        );
    });
    expect(issues).toEqual([]);
  });

  it('places every vehicle exactly once on track in every level', () => {
    expect(eachLevel(checkPlacement)).toEqual([]);
  });

  it('answers cargo questions without Falkenried sidings in every level', () => {
    const issues = eachLevel((id) => {
      const s = levelState(id);
      for (const order of s.orders) {
        expect(s.vehicles[order.vehicleId], order.id).toBeDefined();
        expect(() => cargoReason(s, order)).not.toThrow();
      }
    });
    expect(issues).toEqual([]);
  });

  it('starts the G8.1 with tender inside the curve', () => {
    const s = levelState('g81-kurve');
    const edge = s.network.edges.bogen;
    expect(edge.geometry.minRadius).toBeCloseTo(127, 0);
    const parts = vehiclePartPoses(s, 'g8-01');
    expect(parts.map((p) => p.partId)).toEqual(['engine', 'tender']);
    expect(Math.abs(parts[0].angle - parts[1].angle)).toBeGreaterThan(0.01);
  });

  it('runs the G8.1 level with the real simulation', () => {
    const s = buildTestLevel('g81-kurve');
    s.paused = false;
    const before = vehiclePoses(s)[0].distance;
    applyCommand(s, {
      type: 'driveTo',
      consistId: 'g81',
      edgeId: 'bogen',
      distance: before + 40,
    });
    runUntil(s, (s) => s.consists[0].target === null && !s.consists[0].speed);
    expect(vehiclePoses(s)[0].distance).toBeGreaterThan(before + 30);
  });

  it('names every level in the header catalogue', () => {
    const titles = testLevelTitles();
    expect(titles.map(([id]) => id).toSorted()).toEqual(ids.toSorted());
    for (const [, title] of titles) {
      expect(title.name).not.toBe('');
      expect(title.kind).not.toBe('');
    }
  });

  it('rejects unknown levels', () => {
    expect(isTestLevel('falkenried')).toBe(false);
    expect(() => buildTestLevel('falkenried')).toThrow('Unbekannte Testebene');
  });
});
