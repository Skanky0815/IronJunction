import {
  LINE_LAYOUT as L,
  WEST_ACCESS_LENGTH,
} from '../../src/simulation/world-line-layout';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';

describe('Signalkombinationen und Gleissperrsignale', () => {
  const { network } = createWorld();
  const byId = (id: string) => network.signals.find((s) => s.id === id)!;

  it('stellt jedes kombinierte Rangiersignal 5 m vor sein Hauptsignal', () => {
    const combined = network.signals.filter((s) => s.trainControlledBy);
    expect(
      combined.map((s) => `${s.id}>${s.trainControlledBy}`).sort(),
    ).toEqual(['Sp1o>P1', 'Sp1w>Q1', 'Sp2o>P2', 'Sp2w>Q2', 'SpO>F']);
    for (const ground of combined) {
      const main = byId(ground.trainControlledBy!);
      expect(main.kind).toBe('semaphore');
      expect(main.position.edgeId).toBe(ground.position.edgeId);
      expect(main.position.direction).toBe(ground.position.direction);
      expect(main.interlockingId).toBe(ground.interlockingId);
      const ahead =
        (main.position.distance - ground.position.distance) *
        main.position.direction;
      expect(ahead).toBeCloseTo(5, 6);
    }
  });

  it('gibt Gleis 2 bis 4 an beiden Enden ein Rangiersignal', () => {
    for (const edgeId of ['g0', 'g1', 'g2', 'g3', 'g4']) {
      const ground = network.signals.filter(
        (s) => s.kind === 'ground' && s.position.edgeId === edgeId,
      );
      expect(ground.map((s) => s.position.direction).sort()).toEqual([-1, 1]);
    }
  });

  it('teilt die Strecke nach Westhafen mit der Blockstelle Bkw', () => {
    const { blockPosts } = createWorld();
    expect(blockPosts.map((p) => p.id)).toEqual(['Bk', 'Bkw']);
    expect(WEST_ACCESS_LENGTH + network.edges.lead.geometry.length).toBeCloseTo(
      L.end,
      0,
    );
    expect(byId('Bkw1').position).toEqual({
      edgeId: 'lead',
      distance: L.block - WEST_ACCESS_LENGTH,
      direction: -1,
    });
    expect(byId('Bkw2').position.direction).toBe(1);
    expect(byId('Vbkw1').distantFor).toBe('Bkw1');
    expect(byId('Vbkw2').distantFor).toBe('Bkw2');
  });
});
