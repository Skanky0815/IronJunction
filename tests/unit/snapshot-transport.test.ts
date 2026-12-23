import { describe, expect, it } from 'vitest';
import { snapshotWriter } from '../../src/workers/snapshot-writer';
import { snapshotReader } from '../../src/application/snapshot-reader';
import { startStation } from '../../src/simulation/district';
import { tablePlan } from '../../src/simulation/level-depot';
import { alignTable } from '../../src/simulation/turntable';
import { tick } from '../../src/simulation/engine';

describe('worker snapshots', () => {
  it.each(['falkenried', 'kleinwalde', 'westhafen'] as const)(
    'reuses fixed tracks but sends live state for %s',
    (station) => {
      const state = startStation(station),
        write = snapshotWriter(),
        read = snapshotReader();
      const first = read(structuredClone(write(state)));
      state.paused = false;
      tick(state);
      const packet = structuredClone(write(state));
      if (packet.type !== 'update') throw Error('Missing update');
      expect(packet.network).not.toHaveProperty('edges');
      const next = read(packet);
      expect(next).toEqual(state);
      expect(first.time).toBeLessThan(next.time);
      expect(next.network.switches).not.toBe(first.network.switches);
      const fixed = Object.keys(first.network.edges).find(
        (id) => id !== packet.table?.id,
      )!;
      expect(next.network.edges[fixed]).toBe(first.network.edges[fixed]);
    },
  );
  it('keeps the previous turntable pose intact through rotation and locking', () => {
    const state = startStation('westhafen'),
      write = snapshotWriter(),
      read = snapshotReader();
    const { edge } = tablePlan(state.network);
    const initial = read(structuredClone(write(state)));
    const old = structuredClone(initial.network.edges[edge]);
    alignTable(state.network, 0.12, false);
    const turned = read(structuredClone(write(state)));
    expect(turned.network).toEqual(state.network);
    expect(turned.network.edges[edge]).not.toEqual(old);
    expect(initial.network.edges[edge]).toEqual(old);
    alignTable(state.network, 0, true);
    expect(read(structuredClone(write(state))).network).toEqual(state.network);
  });
  it('replaces the full base after changing stations or restoring a save', () => {
    const write = snapshotWriter(),
      read = snapshotReader();
    read(structuredClone(write(startStation('falkenried'))));
    const next = startStation('westhafen');
    expect(read(structuredClone(write(next)))).toEqual(next);
    const restored = structuredClone(next);
    const message = write(restored, 7);
    expect(message.type).toBe('snapshot');
    if (message.type === 'snapshot') expect(message.requestId).toBe(7);
    read(structuredClone(message));
    expect(read(structuredClone(write(restored)))).toEqual(restored);
  });
});
