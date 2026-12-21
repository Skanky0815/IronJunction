import { drawFacilities, drawStationObjects } from './world-view-objects';
import { networkLevel } from '../levels/catalog';
import { withDetail } from './modular/shape-detail';
import { addLightPools } from './world-view-light-pools';
import { drawTownStreet } from './world-view-town-street';
import { timed } from './build-profile';
import {
  drawTelegraphLines,
  drawWorldWorkerHouses,
} from './world-view-worker-houses';
import { drawWorldWireRoutes, prepareWires } from './world-view-wires';

import { drawInterlockingBuildings } from './world-view-signal-boxes';
import { stationPlatform } from './platform-model';
import { addStationPlatform } from './platform-drawing';
import { Container } from './scene';
import { drawMapTrackwork, prepareTrackwork } from './tracks/map-trackwork';
import { planWoodland, plantWoodland } from './world-view-trees';
import { cameraBounds } from './camera-bounds';
import { createTerrainMesh } from './terrain/terrain-mesh';
import { terrainTextures } from './terrain/terrain-materials';
import { drawRivers, prepareTerrain } from './terrain/map-terrain';
import { drawPathCrossings } from './world-view-path-crossings';
import { scenePlan } from './scene-mode';
import { drawDepotBuildings } from './world-view-depot';
import { drawLevelScenery } from './world-view-scenery';
import { drawGroundLevels, drawHarbour } from './world-view-harbour';
import { drawSignalSockets } from './world-view-signal-sockets';
import { gpuLift, gpuScope } from './gpu/gpu-routing';
import { BED_TOP } from './track-style';
import type { WorldContext } from './world-view-types';
import { developmentLevel } from '../test-levels/requested';
import { hasStation } from './world-view-facilities';

function localLayout(
  ctx: WorldContext,
  scenery: ReturnType<typeof scenePlan>,
  sites: ReturnType<typeof planWoodland>,
) {
  const runs = gpuScope(() => drawOperations(ctx, true));
  return {
    runs,
    steps:
      scenery && (scenery.forest || scenery.settlement || scenery.telegraph)
        ? background(ctx, () => true, sites)
        : null,
  };
}
export async function drawStaticLayout(
  ctx: WorldContext,
  disposed: () => boolean,
) {
  const scenery = scenePlan(ctx.network);
  const local = !networkLevel(ctx.network)?.map.terrain.raster;
  const sites = timed('vegetationPlan', () =>
    scenery?.forest && (!developmentLevel() || local) ? planWoodland(ctx) : [],
  );
  if (developmentLevel() || local)
    return localLayout(ctx, local ? scenery : undefined, sites);
  const terrain = prepareTerrain(sites, ctx.network, !!scenery);
  const runs: ReturnType<typeof drawWorldWireRoutes> = [];
  const wire = deferWires(ctx, runs);
  const tracks = prepareTrackwork(ctx);
  await tracks.started;
  if (disposed()) return null;
  gpuScope(() => drawOperations(ctx));
  const [ground, mount] = await Promise.all([terrain, tracks.finish()]);
  if (disposed()) return null;
  timed('terrain', () => gpuScope(() => ground(ctx.layers.ground)));
  timed('trackMount', mount);
  return { runs, steps: background(ctx, wire, scenery ? sites : null) };
}

function deferWires(
  ctx: WorldContext,
  runs: ReturnType<typeof drawWorldWireRoutes>,
) {
  let install: (() => void) | undefined;
  void prepareWires(ctx).then(
    (job) => {
      install = () => {
        runs.push(...drawWorldWireRoutes(ctx, job));
      };
    },
    (error) => {
      install = () => {
        throw error;
      };
    },
  );
  return () => {
    if (!install) return false;
    install();
    return true;
  };
}

function drawOperations(ctx: WorldContext, local = false) {
  const { network } = ctx;
  const platform = () => {
    if (hasStation(network)) timed('platform', () => drawPlatform(ctx));
    withDetail('building', () => drawStationObjects(ctx));
  };
  if (developmentLevel() === 'e2e-testgleis') testMeadow(ctx);
  if (!local) platform();
  timed('depot', () => withDetail('building', () => drawDepotBuildings(ctx)));
  const runs = drawGround(ctx, local);
  timed('facilities', () => withDetail('building', () => drawMapObjects(ctx)));
  if (local) drawLocalTracks(ctx, platform);
  timed('crossings', () => {
    if (!developmentLevel()) drawPathCrossings(ctx);
    if (hasStation(network)) drawPlatformCrossings(ctx);
  });
  timed('signalBoxes', () =>
    withDetail('building', () => drawInterlockingBuildings(ctx)),
  );
  timed('signalSockets', () => drawSignalSockets(ctx));
  return runs;
}

function drawMapObjects(ctx: WorldContext) {
  drawLevelScenery(ctx);
  drawFacilities(ctx);
}
function drawLocalTracks(ctx: WorldContext, platform: () => void) {
  platform();
  drawMapTrackwork(ctx);
}

function drawGround(ctx: WorldContext, local: boolean) {
  if (local && !developmentLevel()) drawRivers(ctx.layers.ground, ctx.network);
  drawGroundLevels(ctx);
  if (ctx.network.quay) withDetail('building', () => drawHarbour(ctx));
  if (!local) return [];

  drawTownStreet(ctx);
  return drawWorldWireRoutes(ctx);
}

function* background(
  ctx: WorldContext,
  wire: () => boolean,
  sites: ReturnType<typeof planWoodland> | null,
) {
  while (!wire()) yield false;
  yield true;
  const plan = scenePlan(ctx.network);
  if (!sites || !plan) return;
  if (plan.settlement)
    yield* timedSteps('workerHouses', drawWorldWorkerHouses(ctx));
  if (plan.telegraph) yield* timedSteps('telegraph', drawTelegraphLines(ctx));
  if (plan.forest || plan.settlement?.trees.length)
    yield* timedSteps('woodland', plantWoodland(ctx, sites));
}

function* timedSteps(name: string, steps: Generator<void>) {
  while (!timed(name, () => steps.next()).done) yield true;
  yield true;
}

function testMeadow(ctx: WorldContext) {
  const { minX, maxX, minY, maxY } = cameraBounds(ctx.network);
  const bounds = {
    left: minX - 850,
    top: minY - 850,
    right: maxX + 850,
    bottom: maxY + 850,
  };
  const base = createTerrainMesh(
    { bounds, width: 1, height: 1, layers: [new Uint8Array(4)] },
    terrainTextures(),
  );
  ctx.layers.ground.addChild(base);
}
function drawPlatform(ctx: WorldContext) {
  const placements = stationPlatform(ctx.network);
  const layer = new Container();
  ctx.layers.world.addChildAt(
    layer,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  const base = BED_TOP;
  gpuLift(base, () =>
    addStationPlatform(
      layer,
      placements.filter((p) => p.kind !== 'crossing'),
      { ...ctx.artwork.coal, ...ctx.artwork.platform },
    ),
  );
  addLightPools(
    ctx,
    placements
      .filter((p) => p.kind === 'lamp')
      .map((p) => ({ ...p.origin, z: base + p.origin.z })),
    'electric',
  );
  ctx.element.dataset.platformObjects = String(placements.length);
}

function drawPlatformCrossings(ctx: WorldContext) {
  const layer = new Container();
  gpuLift(BED_TOP, () =>
    addStationPlatform(
      layer,
      stationPlatform(ctx.network).filter((p) => p.kind === 'crossing'),
      { ...ctx.artwork.coal, ...ctx.artwork.platform },
    ),
  );
  ctx.layers.world.addChildAt(
    layer,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  ctx.element.dataset.platformCrossings = String(layer.children.length);
}
