import { underpassHeight } from '../../src/rendering/wire-underpass';
import { heightAt } from '../../src/simulation/track-height';
import { edgeLines } from '../../src/rendering/terrain/track-index';
import type { Network } from '../../src/shared/types';
import type { WireBundle } from '../../src/rendering/wire-bundles';
import { wireBundles } from '../../src/rendering/wire-bundles';
import { wireBundleParts } from '../../src/rendering/wire-bundle-parts';
import { telegraphLines } from '../../src/rendering/telegraph-line';
import { freeCrossing } from '../../src/rendering/line-clearance';
import { segmentDistance } from '../../src/rendering/terrain/terrain-weights';
import { SLEEPER } from '../../src/rendering/tracks/sleeper-model';
import { expect, it } from 'vitest';
import { stationKeys } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { turnoutTrackRanges } from '../../src/rendering/tracks/map-track-ranges';
import { slipFootprint } from '../../src/rendering/tracks/slip/slip-map-frame';
import {
  trackWireSamples,
  wireRuns,
} from '../../src/rendering/wire-route-model';
import { wireLineIntersection } from '../../src/rendering/wire-route-segments';

it.each(stationKeys)(
  '%s keeps wire crossings outside all visible turnout ranges',
  (id) => {
    const n = startStation(id, false).network;
    const ranges = turnoutTrackRanges(n),
      tracks = trackWireSamples(n);
    const runs = wireRuns(n);
    const bundles = wireBundles(runs, tracks);
    for (const b of bundles) checkParallelClearance(n, b);
    const open = bundles.filter((b) => b.kind === 'open' && b.length > 4);
    if (runs.length > 0 && runs.some((r) => r.length > 50))
      expect(open.length).toBeGreaterThan(0);
    for (const b of open)
      expect(
        wireBundleParts(b, 0).some((p) => p.id.includes('guide-frame')),
      ).toBe(true);
    for (const line of telegraphLines(n)) {
      for (let i = 1; i < line.length; i++)
        expect(freeCrossing(n, line[i - 1], line[i], false)).toBe(true);
    }
    const devices = n.interlockings.flatMap((box) => [
      ...box.switchIds.filter((key) =>
        n.switches.some((sw) => sw.id === key && !sw.hand),
      ),
      ...n.signals
        .filter((sig) => sig.interlockingId === box.id)
        .map((sig) => sig.id),
    ]);
    expect(runs.map((run) => run.id).sort()).toEqual(devices.sort());
    for (const run of runs) {
      for (let j = 1; j < run.points.length; j++) {
        const a = run.points[j - 1],
          b = run.points[j];
        const length = Math.hypot(a.x - b.x, a.y - b.y);
        if (length < 15) continue;
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        let gap = Infinity;
        for (const t of tracks)
          for (let k = 1; k < t.length; k++) {
            const c = t[k - 1],
              d = t[k];
            const sine =
              Math.abs((c.x - d.x) * (a.y - b.y) - (c.y - d.y) * (a.x - b.x)) /
              (length * Math.hypot(c.x - d.x, c.y - d.y));
            if (sine < 0.15) gap = Math.min(gap, segmentDistance(mid, c, d));
          }
        if (gap < Infinity && Math.abs(a.y - b.y) < 0.15 * length)
          expect(gap - SLEEPER.length / 2, run.id).toBeLessThanOrEqual(2.001);
      }
    }
    const conflicts = new Set<string>();
    Object.values(n.edges).forEach((edge, k) => {
      const zones = [
        ...ranges[edge.id],
        ...slipFootprint(n, edge.id).map(([low, high]) => ({ low, high })),
      ];
      const t = tracks[k],
        step = edge.geometry.length / (t.length - 1);
      for (let i = 1; i < t.length; i++) {
        if (!zones.some((r) => r.low <= i * step && r.high >= (i - 1) * step))
          continue;
        for (const run of runs) {
          for (let j = 1; j < run.points.length; j++) {
            const hit = wireLineIntersection(
              run.points[j - 1],
              run.points[j],
              t[i - 1],
              t[i],
            );
            if (!hit) continue;
            const d = (i - 1 + hit.u) * step;
            if (zones.some((r) => r.low <= d && d <= r.high))
              conflicts.add(run.id + ' / ' + edge.id);
          }
        }
      }
    });
    expect([...conflicts]).toEqual([]);
  },
);

function checkParallelClearance(n: Network, bundle: WireBundle) {
  const { a, b, yaw } = bundle;
  const width = bundle.kind === 'duct' ? 0.26 : bundle.width;
  const min = SLEEPER.length / 2 + width / 2;
  for (const { points, box } of edgeLines(n)) {
    if (
      Math.max(a.x, b.x) < box[0] - min ||
      Math.min(a.x, b.x) > box[2] + min ||
      Math.max(a.y, b.y) < box[1] - min ||
      Math.min(a.y, b.y) > box[3] + min
    )
      continue;
    for (let i = 1; i < points.length; i++) {
      const c = points[i - 1],
        d = points[i];
      if (Math.abs(Math.sin(yaw - Math.atan2(d.y - c.y, d.x - c.x))) > 0.5)
        continue;
      const gap = Math.min(
        segmentDistance(a, c, d),
        segmentDistance(b, c, d),
        segmentDistance(c, a, b),
        segmentDistance(d, a, b),
      );
      if (gap < min) {
        const lower = [a, b].map((p) => underpassHeight(n, p));
        const track = Math.min(
          heightAt(c.edge.geometry, c.distance),
          heightAt(d.edge.geometry, d.distance),
        );
        if (lower.every((z) => z !== undefined && track - z >= 5)) continue;
        expect(
          gap,
          bundle.members.map((r) => r.id).join(',') + ' / ' + c.edge.id,
        ).toBeGreaterThanOrEqual(min);
      }
    }
  }
}
