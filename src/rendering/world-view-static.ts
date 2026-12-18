import { drawKleinwalde } from './kleinwalde';
import { groundLevel } from '../simulation/track-height';
import { withDetail } from './modular/shape-detail';
import { GOODS_SHED_TRACK } from '../simulation/world-goods-shed';
import { addLightPools } from './world-view-light-pools';
import { drawTownStreet } from './world-view-town-street';
import { timed } from './build-profile';
import { ZONE_MARKER_SITES } from './zone-markers';
import { loadingZone, hasLoadingSite } from '../simulation/loading-zones';
import { drawTrackAreas } from './world-view-track-areas';
import { TRACK_AREA_COLORS } from './track-area-colors';
import type { LoadingSite } from '../shared/types';
import {
  drawTelegraphLines,
  drawGoodsShed,
  drawWorldWorkerHouses,
} from './world-view-worker-houses';
import { drawWorldWireRoutes, prepareWires } from './world-view-wires';
import { drawWorldQuarry } from './world-view-quarry';
import { drawWorldSawmill } from './world-view-sawmill';
import { createGpuStation } from './gpu/gpu-station';
import { drawWorldBlockPost } from './world-view-block-posts';
import { drawWorldSignalBox } from './world-view-signal-boxes';
import { stationPlatform } from './platform-model';
import { addStationPlatform } from './platform-drawing';
import { Container, Graphics } from './scene';
import type { Network } from '../shared/types';
import { sample } from '../simulation/geometry';
import { drawMapTrackwork, prepareTrackwork } from './tracks/map-trackwork';
import { planWoodland, plantWoodland } from './world-view-trees';
import { prepareTerrain } from './terrain/map-terrain';
import { drawPathCrossings } from './world-view-path-crossings';
import { sceneryEnabled } from './scene-mode';
import { drawDepotBuildings } from './world-view-depot';
import { drawWesthafen } from './world-view-westhafen';
import { drawGroundLevels, drawHarbour } from './world-view-harbour';
import { drawSignalSockets } from './world-view-signal-sockets';
import { gpuLift, gpuScope } from './gpu/gpu-routing';
import { BED_TOP } from './track-style';
import type { WorldContext } from './world-view-types';
import { requestedTestLevel } from '../test-levels/requested';
import {
  hasPlatformStrips,
  hasQuarry,
  hasStation,
} from './world-view-facilities';

export async function drawStaticLayout(
  ctx: WorldContext,
  disposed: () => boolean,
) {
  if (requestedTestLevel())
    return { runs: gpuScope(() => drawLevelLayout(ctx)), steps: null };
  const scenery = sceneryEnabled();
  const sites = timed('vegetationPlan', () =>
    scenery ? planWoodland(ctx) : [],
  );
  const terrain = prepareTerrain(sites, ctx.network, scenery);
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

function drawOperations(ctx: WorldContext) {
  const { network, layers } = ctx;
  timed('platform', () => drawPlatform(ctx));
  timed('depot', () => withDetail('building', () => drawDepotBuildings(ctx)));
  timed('facilities', () => withDetail('building', () => drawFacilities(ctx)));
  timed('trackAreas', () => {
    drawLoadingZones(ctx);
    drawTrackAreas(ctx);
  });

  timed('crossings', () => {
    drawPathCrossings(ctx);
    drawPlatformCrossings(ctx);
    drawTrackEnds(network, layers.rails.ink);
  });
  timed('signalBoxes', () =>
    withDetail('building', () => drawInterlockingBuildings(ctx)),
  );
  timed('signalSockets', () => drawSignalSockets(ctx));
}

function* background(
  ctx: WorldContext,
  wire: () => boolean,
  sites: ReturnType<typeof planWoodland> | null,
) {
  while (!wire()) yield false;
  yield true;
  if (!sites) return;
  yield* timedSteps('workerHouses', drawWorldWorkerHouses(ctx));
  yield* timedSteps('telegraph', drawTelegraphLines(ctx));
  yield* timedSteps('woodland', plantWoodland(ctx, sites));
}

function* timedSteps(name: string, steps: Generator<void>) {
  while (!timed(name, () => steps.next()).done) yield true;
  yield true;
}

function drawLevelLayout(ctx: WorldContext) {
  withDetail('building', () => drawDepotBuildings(ctx));
  drawGroundLevels(ctx);
  withDetail('building', () => drawHarbour(ctx));
  withDetail('building', () => drawWesthafen(ctx));
  drawTownStreet(ctx);
  const runs = drawWorldWireRoutes(ctx);
  withDetail('building', () => drawFacilities(ctx));
  drawLoadingZones(ctx);
  drawTrackAreas(ctx);
  if (hasStation(ctx.network) || ctx.network.edges.kwRamp) drawPlatform(ctx);
  drawMapTrackwork(ctx);
  if (hasStation(ctx.network)) drawPlatformCrossings(ctx);
  drawTrackEnds(ctx.network, ctx.layers.rails.ink);
  withDetail('building', () => drawInterlockingBuildings(ctx));
  drawSignalSockets(ctx);
  return runs;
}

function drawFacilities(ctx: WorldContext) {
  if (ctx.network.edges.saw) drawWorldSawmill(ctx);
  if (hasQuarry(ctx.network)) drawWorldQuarry(ctx);
  if (!requestedTestLevel() || atGoodsShed(ctx.network))
    timed('goodsShed', () => drawGoodsShed(ctx));
}

function atGoodsShed(network: WorldContext['network']) {
  const end = network.nodes.goodsShedEnd?.point;
  return !!end && Math.abs(end.y - GOODS_SHED_TRACK.y) < 1;
}

function drawInterlockingBuildings(ctx: WorldContext) {
  for (const box of ctx.network.interlockings)
    if (!drawWorldBlockPost(ctx, box)) drawWorldSignalBox(ctx, box);
}

function drawLoadingZones(ctx: WorldContext) {
  for (const id of ZONE_MARKER_SITES)
    if (hasLoadingSite(ctx.network, id)) drawLoadingZone(ctx, id);
}
function drawLoadingZone({ layers, network }: WorldContext, id: LoadingSite) {
  const terrain = layers.zones,
    geometry = network.edges[id].geometry,
    zone = loadingZone(network, id),
    steps = Math.max(1, Math.ceil((zone.high - zone.low) / 2));
  for (let i = 0; i <= steps; i++) {
    const p = sample(geometry, zone.low + ((zone.high - zone.low) * i) / steps);
    if (i === 0) terrain.moveTo(p.x, p.y);
    else terrain.lineTo(p.x, p.y);
  }
  terrain.stroke({ color: TRACK_AREA_COLORS.connection, width: 8, alpha: 0.6 });
}

function isTrackEnd(network: Network, id: string) {
  const buffer = network.stopMarkers?.some(
    (m) =>
      m.kind === 'bufferStop' &&
      (m.position.direction === 1
        ? network.edges[m.position.edgeId].to
        : network.edges[m.position.edgeId].from) === id,
  );
  return (
    !buffer &&
    !['eastBoundary', 'approach', 'smokebox'].includes(id) &&
    !network.switches.some((s) => s.nodeId === id) &&
    Object.values(network.edges).filter((e) => e.from === id || e.to === id)
      .length === 1
  );
}

function drawTrackEnds(network: Network, rails: Graphics) {
  for (const node of Object.values(network.nodes).filter((n) =>
    isTrackEnd(network, n.id),
  ))
    rails.rect(node.point.x - 2, node.point.y - 6, 4, 12).fill(0x6a4c39);
}

function drawPlatform(ctx: WorldContext) {
  const placements = stationPlatform(ctx.network);
  const layer = new Container();
  ctx.layers.world.addChildAt(
    layer,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  const base = BED_TOP + platformBase(ctx);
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
  if (!hasPlatformStrips(ctx.network))
    withDetail('building', () => drawReceptionBuilding(ctx));
}

function platformBase(ctx: WorldContext) {
  const first = stationPlatform(ctx.network)[0]?.origin;
  return first ? groundLevel(ctx.network, first) : 0;
}

function drawPlatformCrossings(ctx: WorldContext) {
  const layer = new Container();
  gpuLift(BED_TOP + platformBase(ctx), () =>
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

function drawReceptionBuilding(ctx: WorldContext) {
  if (ctx.network.edges.kwRamp) return drawKleinwalde(ctx);
  const model = createGpuStation(
    'medium',
    { ...ctx.artwork.coal, ...ctx.artwork.platform },
    { porch: true },
  );
  model.place(569, 322.5, 0);
  const building = model.root;
  building.position.set(569, 322.5);
  ctx.layers.world.addChildAt(
    building,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  ctx.element.dataset.stationBuilding = 'medium';
  ctx.element.dataset.stationPorch = 'true';
}
