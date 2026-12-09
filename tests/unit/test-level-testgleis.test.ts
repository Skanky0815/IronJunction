import { describe, expect, it } from 'vitest';
import { buildTestLevel } from '../../src/test-levels/levels';
import { applyCommand } from '../../src/simulation/engine';
import { vehiclePoses } from '../../src/simulation/track';
import { runUntil } from '../helpers/scenario';
import type { GameState } from '../../src/shared/types';

const TOE_CLEARANCE = 5;

function signalClearances(s: GameState) {
  const { network } = s;
  return network.signals.flatMap((signal) =>
    network.switches.flatMap((sw) => {
      const e = network.edges[signal.position.edgeId];
      if (e.from !== sw.nodeId && e.to !== sw.nodeId) return [];
      const layout = network.turnouts.find((t) => t.switchId === sw.id)!;
      const distance =
        e.from === sw.nodeId
          ? signal.position.distance
          : e.geometry.length - signal.position.distance;
      const minimum = sw.branches.includes(e.id)
        ? layout.fouling
        : TOE_CLEARANCE;
      return [{ label: `${signal.id} an ${sw.id}`, distance, minimum }];
    }),
  );
}

const arrived = (s: GameState) =>
  s.consists.find((c) => c.id === 't3')!.target === null &&
  !s.consists.find((c) => c.id === 't3')!.speed;

describe('Testgleis', () => {
  it('builds a lever turnout, a hand turnout, signals, boards and an interlocking', () => {
    const { network } = buildTestLevel('e2e-testgleis');
    expect(network.switches.map((sw) => [sw.id, !!sw.hand])).toEqual([
      ['W1', false],
      ['W2', true],
    ]);
    expect(network.turnouts).toHaveLength(2);
    expect(network.interlockings[0].switchIds).toEqual(['W1']);
    expect(
      network.signals.map((s) => `${s.id}:${s.kind}:${s.arms ?? ''}`),
    ).toEqual([
      'Va:distant:',
      'A:semaphore:2',
      'N1:semaphore:1',
      'Sp2:ground:',
    ]);
    expect(network.signals[0].distantFor).toBe('A');
    expect(
      network.stopMarkers.filter((m) => m.board).map((m) => m.kind),
    ).toEqual(expect.arrayContaining(['stop', 'shuntLimit', 'bufferStop']));
  });

  it('keeps signals clear of the turnout like in Falkenried', () => {
    const list = signalClearances(buildTestLevel('e2e-testgleis'));
    expect(list.length).toBeGreaterThan(0);
    for (const p of list)
      expect(p.distance, p.label).toBeGreaterThanOrEqual(p.minimum);
  });

  it('drives the T3 over the turnout onto track 2 with the real interlocking', () => {
    const s = buildTestLevel('e2e-testgleis');
    s.paused = false;
    applyCommand(s, {
      type: 'driveTo',
      consistId: 't3',
      edgeId: 'gleis2',
      distance: 180,
    });
    runUntil(s, arrived);
    const pose = vehiclePoses(s).find((p) => p.id === 'lok-01')!;
    expect(pose.edgeId).toBe('gleis2');
    expect(s.network.switches[0].active).toBe('gleis2');
  });
});
