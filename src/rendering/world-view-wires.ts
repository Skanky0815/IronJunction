import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { BALLAST } from './tracks/track3d/track3d-profile';
import { RAIL_LEVEL } from './track-style';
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

export function drawWorldWireRoutes(ctx: WorldContext, runs: WireRun[]) {
  const bundles = wireBundles(runs, trackWireSamples(ctx.network));
  for (const run of runs) run.display = wireBayStrands(run);
  for (const bundle of bundles)
    bundle.members.forEach((run, i) =>
      run.display!.push(...bundleStrands(bundle, run, i)),
    );
  for (const run of runs) drawStrands(ctx, ctx.layers.wires, run.display!);
  const root = new Container({
    label: 'wire-route-infrastructure',
    eventMode: 'none',
  });
  root.addChild(
    paintParts(
      [
        ...bundles.flatMap((b, i) => wireBundleParts(b, i)),
        ...wireCornerParts(runs),
      ],
      ctx,
    ),
  );
  ctx.layers.world.addChildAt(
    root,
    ctx.layers.world.getChildIndex(ctx.layers.wires) + 1,
  );
  ctx.layers.signalLayer.addChild(
    paintParts(runs.flatMap(wireTensionerParts), ctx),
  );
  publishRoutes(ctx, runs, bundles);
}

function paintParts(parts: PlacedPart[], ctx: WorldContext) {
  const g = new Graphics();
  paintAssemblyInOrder(
    g,
    parts.map((p) => drape(ctx, p)),
    {
      ...ctx.artwork.coal,
      ...ctx.artwork.platform,
    },
  );
  return g;
}

function drawStrands(ctx: WorldContext, g: Graphics, strands: Vec3[][]) {
  for (const strand of strands) {
    const points = strand.map((p) =>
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

const CREST = RAIL_LEVEL + BALLAST.surface;
function wireLift(ctx: WorldContext, p: { x: number; y: number }) {
  const h = bedHeight(ctx.network, p);
  return h >= CREST - 1e-6 ? h - 0.1 : h;
}

function drape(ctx: WorldContext, part: PlacedPart): PlacedPart {
  const lift = wireLift(ctx, part.position);
  return { ...part, position: { ...part.position, z: part.position.z + lift } };
}
