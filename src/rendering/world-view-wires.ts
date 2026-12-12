import { roadDucts, wireRoadCover } from './wire-road-ducts';
import { timed } from './build-profile';
import { bedHeight, onSandPlanum } from './tracks/track3d/track3d-bed-height';
import { shearPart } from './wire-drape';
import { Container, Graphics } from 'pixi.js';
import type { WorldContext } from './world-view-types';
import type { WireRun } from './wire-route-model';
import { trackWireSamples } from './wire-route-model';
import { wireTensionerParts, wireCornerParts } from './wire-route-parts';
import { wireBayStrands } from './wire-route-strands';
import type { WireBundle } from './wire-bundles';
import { wireBundles } from './wire-bundles';
import { wireBundleParts, bundleStrands } from './wire-bundle-parts';
import { paintAssemblyInOrder } from './modular/drawing';
import { project } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';

function prepareStrands(ctx: WorldContext, runs: WireRun[]) {
  const bundles = timed('wireBundles', () =>
    roadDucts(
      wireBundles(runs, trackWireSamples(ctx.network), (p) =>
        onSandPlanum(ctx.network, p),
      ),
      wireRoadCover(ctx.network),
    ),
  );
  timed('wireStrands', () => {
    for (const run of runs) run.display = wireBayStrands(run);
    for (const bundle of bundles.filter((b) => b.kind === 'open'))
      bundle.members.forEach((run, i) =>
        run.display!.push(...bundleStrands(bundle, run, i)),
      );
  });
  return bundles;
}

export function drawWorldWireRoutes(ctx: WorldContext, runs: WireRun[]) {
  const bundles = prepareStrands(ctx, runs);
  timed('wireDraw', () => {
    for (const run of runs) drawStrands(ctx, ctx.layers.wires, run.display!);
  });
  const root = new Container({
    label: 'wire-route-infrastructure',
    eventMode: 'none',
  });
  const posts = timed('wirePostParts', () =>
    infrastructure(ctx, runs, bundles),
  );
  timed('wirePostPaint', () => root.addChild(paintParts(posts, ctx)));
  ctx.layers.world.addChildAt(
    root,
    ctx.layers.world.getChildIndex(ctx.layers.wires) + 1,
  );
  ctx.layers.signalLayer.addChild(
    paintParts(
      runs.flatMap(wireTensionerParts).map((p) => drape(ctx, p)),
      ctx,
    ),
  );
  publishRoutes(ctx, runs, bundles);
}

function infrastructure(
  ctx: WorldContext,
  runs: WireRun[],
  bundles: WireBundle[],
) {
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

function paintParts(parts: PlacedPart[], ctx: WorldContext) {
  const g = new Graphics();
  paintAssemblyInOrder(g, parts, {
    ...ctx.artwork.coal,
    ...ctx.artwork.platform,
  });
  return g;
}

function drawStrands(ctx: WorldContext, g: Graphics, strands: Vec3[][]) {
  for (const strand of strands) {
    const points = densify(strand).map((p) =>
      project({ ...p, z: p.z + wireLift(ctx, p) }),
    );
    for (const [width, color] of [
      [0.018, 0x343d33],
      [0.008, 0x969a86],
    ]) {
      g.moveTo(points[0].x, points[0].y);
      for (const p of points.slice(1)) g.lineTo(p.x, p.y);
      g.stroke({ width, color, cap: 'round', join: 'round' });
    }
  }
}

function publishRoutes(
  ctx: WorldContext,
  runs: WireRun[],
  bundles: WireBundle[],
) {
  Object.assign(ctx.element.dataset, {
    wireRoutes: String(runs.length),
    wireTensioners: String(runs.filter((r) => r.bank).length * 2),
    wireBundles: String(bundles.length),
    wireUnderpasses: String(bundles.filter((b) => b.kind === 'duct').length),
    wireChannels: String(bundles.filter((b) => b.kind === 'channel').length),
  });
}

const BURY = 0.03;
function wireLift(ctx: WorldContext, p: { x: number; y: number }) {
  const h = bedHeight(ctx.network, p);
  return h > BURY ? h - BURY : h;
}

function axisLift(ctx: WorldContext, b: WireBundle) {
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

function drape(ctx: WorldContext, part: PlacedPart): PlacedPart {
  const lift = wireLift(ctx, part.position);
  return { ...part, position: { ...part.position, z: part.position.z + lift } };
}
