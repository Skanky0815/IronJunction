import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { blockAt, trackBlocks } from '../../src/simulation/blocks';
import { entryBlock } from '../../src/simulation/traffic';

it('leitet Blockabschnitte von Hauptsignal zu Hauptsignal aus den Signalstandorten ab', () => {
  const s = createWorld(),
    blocks = trackBlocks(s.network);
  const mainSignals = s.network.signals.filter(
    (sig) => sig.kind === 'semaphore',
  );
  expect(blocks.map((b) => b.signalId).sort()).toEqual(
    mainSignals.map((sig) => sig.id).sort(),
  );
  const v = blocks.find((b) => b.signalId === 'V')!;
  expect(v.ranges).toEqual([
    { edgeId: 'lead', low: 100, high: 330, direction: -1 },
  ]);
  const n = blocks.find((b) => b.signalId === 'N')!;
  expect(n.ranges.map((r) => r.edgeId).sort()).toEqual([
    'approachEast',
    'east',
  ]);
  expect(n.ranges.find((r) => r.edgeId === 'east')!.low).toBe(90);
  // Behind V the block of the following signal A starts.
  expect(blockAt(s.network, 'lead', 50, -1)!.signalId).toBe('A');
  expect(entryBlock(s, 'west')!.signalId).toBe('V');
  expect(entryBlock(s, 'east')!.signalId).toBe('N');
  for (const block of blocks)
    for (const r of block.ranges) {
      expect(r.high).toBeGreaterThan(r.low);
      expect(r.low).toBeGreaterThanOrEqual(0);
      expect(r.high).toBeLessThanOrEqual(
        s.network.edges[r.edgeId].geometry.length + 1e-9,
      );
    }
  // No further main signal of the same travel direction lies inside a block;
  // ranges may be shared ahead of facing points (route-dependent blocks).
  for (const block of blocks)
    for (const r of block.ranges)
      for (const sig of mainSignals)
        if (
          sig.position.edgeId === r.edgeId &&
          sig.position.direction === r.direction
        )
          expect(
            sig.position.distance <= r.low + 1e-6 ||
              sig.position.distance >= r.high - 1e-6,
          ).toBe(true);
});

it('teilt einen Block, sobald ein weiteres Hauptsignal auf dem Gleis steht', () => {
  const s = createWorld();
  s.network.signals.push({
    id: 'Blk',
    name: 'Blocksignal',
    kind: 'semaphore',
    position: { edgeId: 'approachEast', distance: 400, direction: -1 },
    interlockingId: 'Ai',
    enabled: true,
    arms: 1,
  });
  const blocks = trackBlocks(s.network);
  expect(blocks.find((b) => b.signalId === 'Blk')!.ranges).toEqual([
    { edgeId: 'approachEast', low: 400, high: 810, direction: -1 },
  ]);
  expect(
    blocks
      .find((b) => b.signalId === 'N')!
      .ranges.find((r) => r.edgeId === 'approachEast'),
  ).toEqual({ edgeId: 'approachEast', low: 0, high: 400, direction: -1 });
  expect(entryBlock(s, 'east')!.signalId).toBe('Blk');
});
