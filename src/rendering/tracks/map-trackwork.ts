import { depot } from '../../simulation/level-depot';
import { buildJob } from '../build-job';
import { trackJob } from './track-job';
import type { TrackJob } from './track-job';
import { mapJob } from '../map-job';
import { mountPacked } from '../gpu/mount-packed';
import { recordDuration, timed } from '../build-profile';
import { trackBedPlan } from './track-bed-model';
import type { BedStrip } from './track-bed-model';
import { ModelLayer } from '../model-layer';
import { placeAssembly, point } from '../modular/assembly';
import { gpuLift, gpuScope } from '../gpu/gpu-routing';
import { RAIL_LEVEL } from '../track-style';
import { bedShapes, sandVeil } from './track3d/track3d-shapes';
import { stationFillShapes } from './track3d/track3d-station-fill';
import { BALLAST } from './track3d/track3d-profile';
import { outsidePlateaus } from '../terrain/yard-plateaus';
import { outsideQuay } from '../quay-footprint';
import { paintAssemblyParts } from '../modular/drawing';
import type { Part } from '../modular/assembly';
import type { MaterialPalette } from '../coal-materials';
import type { WorldContext } from '../world-view-types';

function staticNetwork(ctx: WorldContext) {
  const n = ctx.network;
  const table = depot(n)?.table;
  if (!table) return n;
  const edges = { ...n.edges };
  delete edges[table.edge];
  return { ...n, edges };
}
function jobs(ctx: WorldContext) {
  const palette = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const base = { ...mapJob(ctx), network: staticNetwork(ctx) };
  return {
    palette,
    sleepers: { ...base, kind: 'sleepers' },
    rails: { ...base, kind: 'rails' },
  } as const;
}

function prepare(job: TrackJob) {
  return buildJob(
    () =>
      new Worker(new URL('./track-worker.ts', import.meta.url), {
        type: 'module',
      }),
    job,
    trackJob,
  );
}

export function prepareTrackwork(ctx: WorldContext) {
  const { palette, sleepers, rails } = jobs(ctx);
  const pending = prepare(sleepers);
  return {
    started: pending.started,
    async finish() {
      timed('bed', () => gpuScope(() => drawBed(ctx, palette)));
      const railModel = trackJob(rails);
      const model = await pending.result;
      return () => mountTracks(ctx, palette, model, railModel);
    },
  };
}

export function drawMapTrackwork(ctx: WorldContext) {
  const { palette, sleepers, rails } = jobs(ctx);
  drawBed(ctx, palette);
  mountTracks(ctx, palette, trackJob(sleepers), trackJob(rails));
}

function mountTracks(
  ctx: WorldContext,
  palette: MaterialPalette,
  sleepers: ReturnType<typeof trackJob>,
  rails: ReturnType<typeof trackJob>,
) {
  recordDuration('sleepers', sleepers.ms);
  recordDuration('rails', rails.ms);
  const root = mountPacked(sleepers.layers, palette, RAIL_LEVEL);
  root.label = 'track-sleepers';
  ctx.layers.world.addChildAt(
    root,
    ctx.layers.world.getChildIndex(ctx.layers.trackRods),
  );
  ctx.layers.rails.addChild(mountPacked(rails.layers, palette, RAIL_LEVEL));
  ctx.element.dataset.trackSleeperParts = String(sleepers.count);
  ctx.element.dataset.trackSleeperTextures = '0';
}

function paintParts(parts: Part[], materials: MaterialPalette, id: string) {
  const g = new ModelLayer();
  g.label = id;
  paintAssemblyParts(
    g,
    placeAssembly({ id, parts }, {}),
    true,
    materials,
    true,
    false,
  );
  return g;
}

function drawBed(ctx: WorldContext, materials: MaterialPalette) {
  const plateaus = outsidePlateaus(ctx.network),
    quay = outsideQuay(ctx.network),
    visible = (shape: Parameters<typeof quay>[0]) =>
      plateaus(shape) && quay(shape);
  const parts = [
    ...trackBedPlan(staticNetwork(ctx)).map((strip, i) => ({
      id: `bed:${i}`,
      origin: point(),
      shapes: (strip.alpha >= 1
        ? bedShapes(strip, strip.kind)
        : transitionShapes(strip)
      ).filter(visible),
    })),
    {
      id: 'bed:station-fill',
      origin: point(),
      shapes: stationFillShapes(ctx.network).filter(visible),
    },
  ];
  ctx.layers.world.addChildAt(
    gpuLift(RAIL_LEVEL, () => paintParts(parts, materials, 'map-bed')),
    ctx.layers.world.getChildIndex(ctx.layers.terrain) + 1,
  );
}

function transitionShapes(strip: BedStrip) {
  const { sand, ballast } = BALLAST.crest,
    crest = ballast + (sand - ballast) * strip.alpha;
  return [
    ...bedShapes(strip, 'ballast', crest),
    ...sandVeil(strip, crest, strip.alpha),
  ];
}

export function disposeMapTrackwork(ctx: WorldContext) {
  void ctx;
}
