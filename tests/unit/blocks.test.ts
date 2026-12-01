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
  // Every turnout area ends at its fouling point (turnout clearance) or at a
  // main signal standing at most 5 m beyond it (no splinter blocks).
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
  // Exit signals P1/Q1 limit the turnout areas of Gl1 directly.
  expect(
    blocks.filter(
      (b) => b.kind === 'track' && b.ranges.some((r) => r.edgeId === 'g1'),
    ),
  ).toHaveLength(1);
  // No main signal stands inside a block.
  for (const sig of s.network.signals.filter((x) => x.kind === 'semaphore'))
    for (const r of ranges.filter((r) => r.edgeId === sig.position.edgeId))
      expect(
        sig.position.distance <= r.low + 1e-6 ||
          sig.position.distance >= r.high - 1e-6,
      ).toBe(true);
  // Station tracks are separate blocks between their fouling points.
  const tracks = ['g1', 'g2', 'g3', 'g4'].map((id) =>
    blockAt(s.network, id, s.network.edges[id].geometry.length / 2)!,
  );
  expect(new Set(tracks.map((b) => b.id)).size).toBe(4);
  for (const [i, block] of tracks.entries())
    expect(block.ranges.every((r) => r.edgeId === `g${i + 1}`)).toBe(true);
  // Line blocks between boundary and home signal.
  expect(entryBlock(s, 'west')!.ranges).toEqual([
    { edgeId: 'lead', low: 100, high: 330 },
  ]);
  expect(entryBlock(s, 'west')!.signalIds).toEqual(['V']);
  const east = entryBlock(s, 'east')!;
  expect(east.ranges.map((r) => r.edgeId).sort()).toEqual([
    'approachEast',
    'east',
  ]);
  expect(east.ranges.find((r) => r.edgeId === 'east')!.low).toBe(90);
});

it('teilt einen Block, sobald ein weiteres Hauptsignal auf dem Gleis steht', () => {
  const s = createWorld();
  const before = entryBlock(s, 'east')!;
  s.network.signals.push({
    id: 'Blk',
    name: 'Blocksignal',
    kind: 'semaphore',
    position: { edgeId: 'approachEast', distance: 400, direction: -1 },
    interlockingId: 'Ai',
    enabled: true,
    arms: 1,
  });
  const after = entryBlock(s, 'east')!;
  expect(after.id).not.toBe(before.id);
  expect(after.ranges).toEqual([
    { edgeId: 'approachEast', low: 400, high: 810 },
  ]);
  const inner = blockAt(s.network, 'approachEast', 100)!;
  expect(inner.ranges.find((r) => r.edgeId === 'approachEast')).toEqual({
    edgeId: 'approachEast',
    low: 0,
    high: 400,
  });
  expect(inner.signalIds.sort()).toEqual(['Blk', 'N']);
  expect(trackBlocks(s.network)).toHaveLength(
    trackBlocks(createWorld().network).length + 1,
  );
});
