import { slagPitSite } from '../slag-pit-site';
import { slagPitPart } from '../slag-pit-model';
import { trackBedPlan } from './track-bed-model';
import type { BedStrip } from './track-bed-model';
import { Container, Graphics } from 'pixi.js';
import { placeAssembly, point } from '../modular/assembly';
import { gpuLift } from '../gpu/gpu-routing';
import { RAIL_LEVEL } from '../track-style';
import { bedShapes, sandVeil } from './track3d/track3d-shapes';
import { stationFillShapes } from './track3d/track3d-station-fill';
import { BALLAST } from './track3d/track3d-profile';
import { outsidePlateaus } from '../terrain/yard-plateaus';
import { paintAssemblyParts } from '../modular/drawing';
import type { Part } from '../modular/assembly';
import type { MaterialPalette } from '../coal-materials';
import type { WorldContext } from '../world-view-types';
import { mapTurnoutSleepers } from './map-turnout-sleepers';
import { sleeperBandBoundaries } from './map-sleeper-boundaries';
import { ordinarySleeperRuns } from './map-sleeper-runs';
import { slipFootprint, slipSwitchIds } from './slip/slip-map-frame';
import { slipSleeperParts } from './slip/slip-map-parts';
import {
  networkRailParts,
  runSleeperParts,
  turnoutSleeperPart,
} from './track3d/track3d-network';

export function drawMapTrackwork(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const root = new Container({ label: 'track-sleepers', eventMode: 'none' });
  drawBed(ctx, materials);
  const parts = sleeperParts(ctx);
  root.addChild(
    gpuLift(RAIL_LEVEL, () => paintParts(parts, materials, 'map-sleepers')),
  );
  ctx.layers.world.addChildAt(
    root,
    ctx.layers.world.getChildIndex(ctx.layers.trackRods),
  );
  drawRails(ctx, materials);
  ctx.element.dataset.trackSleeperParts = String(parts.length);
  ctx.element.dataset.trackSleeperTextures = '0';
}

function sleeperParts(ctx: WorldContext) {
  const plans = turnoutPlans(ctx),
    parts = [
      ...[...plans.values()].flat().map(turnoutSleeperPart),
      ...slipSleeperParts(ctx.network),
    ],
    ranges = sleeperBandBoundaries(ctx.network, plans);
  const pit = slagPitSite(ctx.network);
  if (pit) {
    ranges[pit.edgeId].push({ low: pit.low, high: pit.high });
    parts.push(slagPitPart(point(pit.x, pit.y), pit.angle));
  }
  for (const edge of Object.values(ctx.network.edges)) {
    const excluded = [
      ...ranges[edge.id],
      ...slipFootprint(ctx.network, edge.id).map(([low, high]) => ({
        low,
        high,
      })),
    ];
    const { runs, joints } = ordinarySleeperRuns(
      edge.geometry.length,
      excluded,
    );
    parts.push(...runSleeperParts(edge, runs, joints));
  }
  return parts;
}

function drawRails(ctx: WorldContext, materials: MaterialPalette) {
  const placed = placeAssembly(
    { id: 'map-rails', parts: networkRailParts(ctx.network) },
    {},
  );
  ctx.layers.rails.position.set(0, 0);
  ctx.layers.rails.clear();
  gpuLift(RAIL_LEVEL, () =>
    paintAssemblyParts(ctx.layers.rails, placed, true, materials, true, false),
  );
}

function paintParts(parts: Part[], materials: MaterialPalette, id: string) {
  const g = new Graphics();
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
  const visible = outsidePlateaus(ctx.network);
  const parts = [
    ...trackBedPlan(ctx.network).map((strip, i) => ({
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

function turnoutPlans(ctx: WorldContext) {
  const slips = slipSwitchIds(ctx.network);
  return new Map(
    ctx.network.switches
      .filter((sw) => !slips.has(sw.id))
      .map((sw) => [sw.id, mapTurnoutSleepers(ctx.network, sw)]),
  );
}
