import { heightOffset } from '../modular/assembly';
import { TRACK_RAIL_HEIGHT } from '../track-style';
import { createTrackBed } from './track-bed-drawing';
import { trackBedPlan } from './track-bed-model';
import { Container, Graphics } from 'pixi.js';
import { placeAssembly, point } from '../modular/assembly';
import { paintAssemblyInOrder } from '../modular/drawing';
import type { Part } from '../modular/assembly';
import type { MaterialPalette } from '../coal-materials';
import type { WorldContext } from '../world-view-types';
import { offsetSample } from '../../simulation/geometry';
import { sleeperTimber, SLEEPER } from './sleeper-model';
import { mapTurnoutSleepers } from './map-turnout-sleepers';
import type { MapSleeper } from './map-turnout-sleepers';
import { sleeperBandBoundaries } from './map-sleeper-boundaries';
import { ordinarySleeperRuns } from './map-sleeper-runs';
import { SleeperBandLibrary } from './sleeper-band-library';
import { addSleeperBand } from './sleeper-band';
import { drawTrackRails, STUDY_RAIL_COLORS } from './trackwork';

const libraries = new WeakMap<WorldContext, SleeperBandLibrary>();

function timberPart(s: MapSleeper): Part {
  return {
    ...sleeperTimber(s.id, 0, s.low, s.high, s.seats, s.sliding),
    origin: point(s.point.x, s.point.y),
    yaw: s.yaw,
  };
}

function addJoint(parts: Part[], ctx: WorldContext, edgeId: string, d: number) {
  const edge = ctx.network.edges[edgeId];
  const delta = (SLEEPER.width + SLEEPER.pairGap) / 2;
  for (const shift of [-delta, delta]) {
    const p = offsetSample(edge.geometry, d + shift, 0);
    parts.push({
      ...sleeperTimber(`${edgeId}:${d}:${shift}`, 0),
      origin: point(p.x, p.y),
      yaw: p.angle,
    });
  }
}

export function drawMapTrackwork(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const library = new SleeperBandLibrary(ctx.app.renderer, materials);
  libraries.set(ctx, library);
  const root = new Container({
    label: 'track-sleeper-bands',
    eventMode: 'none',
  });
  const plans = turnoutPlans(ctx);
  drawBed(ctx, materials);
  const parts = [...plans.values()].flat().map(timberPart);
  const ranges = sleeperBandBoundaries(ctx.network, plans);
  for (const edge of Object.values(ctx.network.edges)) {
    const { runs, joints } = ordinarySleeperRuns(
      edge.geometry.length,
      ranges[edge.id],
    );
    for (const run of runs) addSleeperBand(root, edge.geometry, run, library);
    for (const d of joints) addJoint(parts, ctx, edge.id, d);
  }
  root.addChild(drawTimbers(parts, materials));
  ctx.layers.world.addChildAt(
    root,
    ctx.layers.world.getChildIndex(ctx.layers.trackRods),
  );
  ctx.layers.rails.position.copyFrom(heightOffset(TRACK_RAIL_HEIGHT));
  drawTrackRails(ctx.network, ctx.layers.rails, STUDY_RAIL_COLORS, true, false);
  ctx.element.dataset.trackSleeperParts = String(parts.length);
  ctx.element.dataset.trackSleeperTextures = String(library.size);
}

function drawBed(ctx: WorldContext, materials: MaterialPalette) {
  ctx.layers.world.addChildAt(
    createTrackBed(trackBedPlan(ctx.network), materials),
    ctx.layers.world.getChildIndex(ctx.layers.terrain) + 1,
  );
}

export function disposeMapTrackwork(ctx: WorldContext) {
  libraries.get(ctx)?.destroy();
  libraries.delete(ctx);
}

function drawTimbers(parts: Part[], materials: MaterialPalette) {
  const wood = new Graphics();
  const placed = placeAssembly({ id: 'map-sleepers', parts }, {}).sort(
    (a, b) => a.position.y - b.position.y,
  );
  paintAssemblyInOrder(wood, placed, materials);
  return wood;
}

function turnoutPlans(ctx: WorldContext) {
  return new Map(
    ctx.network.switches.map((sw) => [
      sw.id,
      mapTurnoutSleepers(ctx.network, sw),
    ]),
  );
}
