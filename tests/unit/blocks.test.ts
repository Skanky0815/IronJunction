import {
  EAST_ACCESS_LENGTH,
  LINE_LAYOUT as L,
  WEST_ACCESS_LENGTH,
} from '../../src/simulation/world-line-layout';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { blockAt, trackBlocks } from '../../src/simulation/blocks';
import { entryBlock } from '../../src/simulation/traffic';

it('zerlegt das Netz lückenlos und überlappungsfrei an Hauptsignalen und Grenzzeichen', () => {
  const s = createWorld(),
    blocks = trackBlocks(s.network);
  const ranges = blocks.flatMap((b) =>
    b.ranges.map((r) => ({ ...r, block: b.id })),
  );
  for (const edge of Object.values(s.network.edges)) {
    const own = ranges
      .filter((r) => r.edgeId === edge.id)
      .sort((a, b) => a.low - b.low);
    expect(own[0].low).toBeCloseTo(0, 9);
    expect(own.at(-1)!.high).toBeCloseTo(edge.geometry.length, 9);
    for (let i = 1; i < own.length; i++)
      expect(own[i].low).toBeCloseTo(own[i - 1].high, 9);
  }
  for (const sw of s.network.switches) {
    const block = blocks.find((b) => b.id === `block-${sw.id}`)!;
    expect(block.kind).toBe('switch');
    const layout = s.network.turnouts.find((t) => t.switchId === sw.id)!;
    for (const edgeId of [sw.stem, ...sw.branches]) {
      const r = block.ranges.find((r) => r.edgeId === edgeId)!,
        edge = s.network.edges[edgeId],
        limit = edge.from === sw.nodeId ? r.high : r.low,
        extent = r.high - r.low;
      if (Math.abs(extent - layout.clearance[edgeId]) < 1e-9) continue;
      const far = edge.from === sw.nodeId ? edge.to : edge.from;
      const shared = s.network.switches.some((o) => o.nodeId === far);
      if (shared && extent < layout.clearance[edgeId]) {
        const neighbour = blocks.find(
          (b) =>
            b.kind === 'switch' &&
            b.id !== block.id &&
            b.ranges.some((x) => x.edgeId === edgeId),
        )!;
        const rest = neighbour.ranges.find((x) => x.edgeId === edgeId)!;
        expect(extent + rest.high - rest.low).toBeCloseTo(
          edge.geometry.length,
          9,
        );
        continue;
      }
      expect(extent).toBeGreaterThan(layout.clearance[edgeId]);
      expect(extent - layout.clearance[edgeId]).toBeLessThanOrEqual(5 + 1e-9);
      expect(
        s.network.signals.some(
          (sig) =>
            sig.kind === 'semaphore' &&
            sig.position.edgeId === edgeId &&
            Math.abs(sig.position.distance - limit) < 1e-9,
        ),
      ).toBe(true);
    }
  }
  expect(
    blocks.filter(
      (b) => b.kind === 'track' && b.ranges.some((r) => r.edgeId === 'g1'),
    ),
  ).toHaveLength(3);
  for (const sig of s.network.signals.filter((x) => x.kind === 'semaphore'))
    for (const r of ranges.filter((r) => r.edgeId === sig.position.edgeId))
      expect(
        sig.position.distance <= r.low + 1e-6 ||
          sig.position.distance >= r.high - 1e-6,
      ).toBe(true);
  const tracks = ['g1', 'g2', 'g3', 'g4'].map((id) =>
    blockAt(s.network, id, s.network.edges[id].geometry.length / 2)!,
  );
  expect(new Set(tracks.map((b) => b.id)).size).toBe(4);
  for (const [i, block] of tracks.entries())
    expect(block.ranges.every((r) => r.edgeId === `g${i + 1}`)).toBe(true);
  const westBlock = L.block - WEST_ACCESS_LENGTH,
    eastBlock = L.block - EAST_ACCESS_LENGTH;
  expect(entryBlock(s, 'west')!.ranges).toEqual([
    {
      edgeId: 'lead',
      low: westBlock,
      high: s.network.edges.lead.geometry.length,
    },
  ]);
  expect(entryBlock(s, 'west')!.signalIds.sort()).toEqual(['Bkw1', 'Bkw2']);
  expect(blockAt(s.network, 'lead', 200)!.ranges).toEqual([
    { edgeId: 'lead', low: L.entry - WEST_ACCESS_LENGTH, high: westBlock },
  ]);
  const east = entryBlock(s, 'east')!;
  expect(east.ranges).toEqual([
    {
      edgeId: 'approachEast',
      low: eastBlock,
      high: s.network.edges.approachEast.geometry.length,
    },
  ]);
  expect(east.signalIds.sort()).toEqual(['Bk1', 'Bk2']);
  const inner = blockAt(s.network, 'approachEast', 100)!;
  expect(inner.ranges.map((r) => r.edgeId).sort()).toEqual([
    'approachEast',
    'east',
  ]);
  expect(inner.ranges.find((r) => r.edgeId === 'east')!.low).toBe(L.entry);
});

it('teilt einen Block, sobald ein weiteres Hauptsignal auf dem Gleis steht', () => {
  const s = createWorld();
  const before = entryBlock(s, 'east')!;
  s.network.signals.push({
    id: 'Blk',
    name: 'Blocksignal',
    kind: 'semaphore',
    position: { edgeId: 'approachEast', distance: 1500, direction: -1 },
    interlockingId: 'Ai',
    enabled: true,
    arms: 1,
  });
  const after = entryBlock(s, 'east')!;
  expect(after.id).not.toBe(before.id);
  expect(after.ranges).toEqual([
    {
      edgeId: 'approachEast',
      low: 1500,
      high: s.network.edges.approachEast.geometry.length,
    },
  ]);
  const middle = blockAt(s.network, 'approachEast', 1200)!;
  expect(middle.ranges).toEqual([
    { edgeId: 'approachEast', low: L.block - EAST_ACCESS_LENGTH, high: 1500 },
  ]);
  expect(middle.signalIds.sort()).toEqual(['Bk1', 'Bk2', 'Blk']);
  expect(trackBlocks(s.network)).toHaveLength(
    trackBlocks(createWorld().network).length + 1,
  );
});
