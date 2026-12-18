import { withDetail } from './modular/shape-detail';
import { roadDucts, wireRoadCover } from './wire-road-ducts';
import { packModel } from './gpu/packed-model';
import type { PackOptions } from './gpu/packed-model';
import { orderedFaces } from './modular/mesh';
import { bedHeight, onSandPlanum } from './tracks/track3d/track3d-bed-height';
import { shearPart } from './wire-drape';
import type { Network } from '../shared/types';
import type { WireRun } from './wire-route-model';
import { wireRuns, trackWireSamples } from './wire-route-model';
import { wireTensionerParts, wireCornerParts } from './wire-route-parts';
import { wireBayStrands } from './wire-route-strands';
import type { WireBundle } from './wire-bundles';
import { wireBundles } from './wire-bundles';
import { wireBundleParts, bundleStrands } from './wire-bundle-parts';
import { project } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';

export type WireJob = PackOptions & {
  network: Network;
  angle: number;
  elevation: number;
};

function prepareStrands(ctx: WireJob, runs: WireRun[]) {
  const bundles = roadDucts(
    wireBundles(runs, trackWireSamples(ctx.network), (p) =>
      onSandPlanum(ctx.network, p),
    ),
    wireRoadCover(ctx.network),
  );

  for (const run of runs) run.display = wireBayStrands(run);
  for (const bundle of bundles.filter((b) => b.kind === 'open'))
    bundle.members.forEach((run, i) =>
      run.display!.push(...bundleStrands(bundle, run, i)),
    );
  return bundles;
}

function infrastructure(ctx: WireJob, runs: WireRun[], bundles: WireBundle[]) {
  return [
    ...bundles.flatMap((b, i) => {
      if (b.buried) return [];
      const parts = wireBundleParts(b, i);
      if (b.kind === 'open') return parts.map((p) => drape(ctx, p));
      const lift = axisLift(ctx, b);
      return parts.map((p) => shearPart(p, lift));
    }),
    ...wireCornerParts(runs, wireRoadCover(ctx.network)).map((p) =>
      drape(ctx, p),
    ),
  ];
}

const BURY = 0.03;
function wireLift(ctx: WireJob, p: { x: number; y: number }) {
  const h = bedHeight(ctx.network, p);
  return h > BURY ? h - BURY : h;
}

function axisLift(ctx: WireJob, b: WireBundle) {
  const n = Math.max(1, Math.ceil(b.length / 0.4)),
    dx = Math.cos(b.yaw),
    dy = Math.sin(b.yaw);
  const samples = Array.from({ length: n + 1 }, (_, i) => {
    const d = (b.length * i) / n;
    return wireLift(ctx, { x: b.a.x + dx * d, y: b.a.y + dy * d });
  });
  return (p: { x: number; y: number }) => {
    const along = (p.x - b.a.x) * dx + (p.y - b.a.y) * dy,
      t = Math.max(0, Math.min(1, along / b.length)) * n,
      i = Math.min(n - 1, Math.floor(t));
    return samples[i] + (samples[i + 1] - samples[i]) * (t - i);
  };
}

function densify(strand: Vec3[]) {
  return strand.flatMap((b, i) => {
    if (!i) return [b];
    const a = strand[i - 1],
      count = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.5));
    return Array.from({ length: count }, (_, j) => {
      const t = (j + 1) / count;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: a.z + (b.z - a.z) * t,
      };
    });
  });
}

function drape(ctx: WireJob, part: PlacedPart): PlacedPart {
  const lift = wireLift(ctx, part.position);
  return { ...part, position: { ...part.position, z: part.position.z + lift } };
}

function packWire(parts: PlacedPart[], ctx: WireJob) {
  return packModel(
    withDetail('wire', () => orderedFaces(parts)),
    ctx,
  );
}

export function wireJob(ctx: WireJob) {
  const start = performance.now();
  const runs = wireRuns(ctx.network);
  const routed = performance.now();
  const bundles = prepareStrands(ctx, runs);
  const parts = infrastructure(ctx, runs, bundles);
  const prepared = performance.now();
  const posts = packWire(parts, ctx);
  const weights = packWire(
    runs.flatMap(wireTensionerParts).map((p) => drape(ctx, p)),
    ctx,
  );
  const strands = projectStrands(ctx, runs);
  return {
    runs,
    posts,
    weights,
    strands,
    counts: wireCounts(runs, bundles),
    times: {
      wireRuns: routed - start,
      wireParts: prepared - routed,
      wirePack: performance.now() - prepared,
    },
  };
}

function wireCounts(runs: WireRun[], bundles: WireBundle[]) {
  return {
    wireRoutes: String(runs.length),
    wireTensioners: String(runs.filter((r) => r.bank).length * 2),
    wireBundles: String(bundles.length),
    wireUnderpasses: String(bundles.filter((b) => b.kind === 'duct').length),
    wireChannels: String(bundles.filter((b) => b.kind === 'channel').length),
  };
}

function projectStrands(ctx: WireJob, runs: WireRun[]) {
  return runs.flatMap((run) => {
    run.display = run.display!.map((line) =>
      densify(line).map((p) => ({ ...p, z: p.z + wireLift(ctx, p) })),
    );
    return run.display.map((line) => line.map(project));
  });
}
