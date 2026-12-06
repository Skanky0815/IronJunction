import { loadingZone } from '../simulation/loading-zones';
import type { LoadingSite } from '../shared/types';
import {
  drawTelegraphLines,
  drawGoodsShed,
  drawWorldWorkerHouses,
} from './world-view-worker-houses';
import { drawWorldWireRoutes } from './world-view-wires';
import { drawWorldQuarry } from './world-view-quarry';
import { drawWorldSawmill } from './world-view-sawmill';
import { createGpuStation } from './gpu/gpu-station';
import { drawWorldBlockPost } from './world-view-block-posts';
import { drawWorldSignalBox } from './world-view-signal-boxes';
import { stationPlatform } from './platform-model';
import { addStationPlatform } from './platform-drawing';
import { waterCraneSites } from '../simulation/water-cranes';
import { Container, Graphics } from 'pixi.js';
import type { Network } from '../shared/types';
import { sample } from '../simulation/geometry';
import { drawMapTrackwork } from './tracks/map-trackwork';
import { wireRuns } from './wires';
import { addLabel } from './world-view-setup';
import type { LabelStyle } from './world-view-setup';
import { plantWoodland } from './world-view-trees';
import { addMapTerrain } from './terrain/map-terrain';
import { drawPathCrossings } from './world-view-path-crossings';
import { sceneryEnabled } from './scene-mode';
import { drawDepotBuildings } from './world-view-depot';
import { drawSignalSockets } from './world-view-signal-sockets';
import { gpuLift } from './gpu/gpu-routing';
import { BED_TOP, RAIL_LEVEL } from './track-style';
import type { WorldContext } from './world-view-types';
import { requestedTestLevel } from '../test-levels/requested';
import { hasQuarry, hasStation } from './world-view-facilities';

const AREA_LABEL = { color: '#3d5140', bold: true };
const DIRECTION_LABEL = { size: 10, color: '#496343', bold: true };
const PLACE_LABELS: [string, number, number, LabelStyle][] = [
  ['F A L K E N R I E D', 455, 172, { size: 18, color: '#3e553e', bold: true }],
  ['RANGIERBAHNHOF', 496, 198, { size: 9 }],
  ['SÄGEWERK', 1510, 108, { size: 11, ...AREA_LABEL }],
  ['SCHOTTERWERK', 1645, 477, { size: 11, ...AREA_LABEL }],
  ['LOKSCHUPPEN', -560, 452, { size: 10, ...AREA_LABEL }],
  ['WASSERTURM', -519, 444, { size: 7 }],
  ['BEKOHLUNG · BW', -470, 512, { size: 7 }],
  ['NACH WESTHAFEN', 60, 305, { size: 9 }],
  ['NACH LINDENAU →', 1520, 305, { size: 9 }],
  ['BAHNSTEIG', 545, 354, { size: 6 }],
];

export function drawStaticLayout(ctx: WorldContext) {
  if (requestedTestLevel()) return drawLevelLayout(ctx);
  const { layers, network } = ctx;
  const runs = wireRuns(network);
  drawWorldWireRoutes(ctx, runs);
  drawPlatform(ctx);
  drawDepotBuildings(ctx);
  labelBwWaterCrane(ctx);
  drawWorldSawmill(ctx);
  drawFacilities(ctx);
  for (const [text, x, y, style] of PLACE_LABELS)
    addLabel(layers.labels, text, x, y, style);
  drawLoadingZones(ctx);
  drawMapTrackwork(ctx);
  drawGround(ctx);
  drawPathCrossings(ctx);
  drawPlatformCrossings(ctx);
  drawCrossingLabels(ctx);
  drawTrackEnds(network, layers.rails);
  addLabel(layers.labels, 'WESTHAFEN ←', -1190, 327, DIRECTION_LABEL);
  addLabel(layers.labels, '→ LINDENAU', 2480, 327, DIRECTION_LABEL);
  drawInterlockingBuildings(ctx);
  drawSignalSockets(ctx);
  return runs;
}

function drawGround(ctx: WorldContext) {
  const scenery = sceneryEnabled();
  addMapTerrain(
    ctx.layers.ground,
    scenery ? plantWoodland(ctx) : [],
    ctx.network,
    scenery,
  );
  drawGoodsShed(ctx);
  if (scenery) drawWorldWorkerHouses(ctx);
  if (scenery) drawTelegraphLines(ctx);
}

function drawLevelLayout(ctx: WorldContext) {
  const runs = wireRuns(ctx.network);
  drawWorldWireRoutes(ctx, runs);
  drawFacilities(ctx);
  if (hasStation(ctx.network)) drawPlatform(ctx);
  drawMapTrackwork(ctx);
  if (hasStation(ctx.network)) drawPlatformCrossings(ctx);
  drawTrackEnds(ctx.network, ctx.layers.rails);
  drawInterlockingBuildings(ctx);
  drawSignalSockets(ctx);
  return runs;
}

function drawFacilities(ctx: WorldContext) {
  if (hasQuarry(ctx.network)) drawWorldQuarry(ctx);
}

function drawInterlockingBuildings(ctx: WorldContext) {
  for (const box of ctx.network.interlockings)
    if (!drawWorldBlockPost(ctx, box)) drawWorldSignalBox(ctx, box);
}

function drawLoadingZones(ctx: WorldContext) {
  for (const id of ['saw', 'mine', 'goodsShed', 'coal'] as const)
    drawLoadingZone(ctx, id);
}
function drawLoadingZone({ layers, network }: WorldContext, id: LoadingSite) {
  const terrain = layers.zones,
    edge = network.edges[id];
  const zone = loadingZone(network, id);
  for (let d = zone.low; d <= zone.high; d += 2) {
    const p = sample(edge.geometry, d);
    if (d === zone.low) terrain.moveTo(p.x, p.y);
    else terrain.lineTo(p.x, p.y);
  }
  terrain.stroke({
    color: 0xd9bf78,
    width: id === 'coal' ? 3.4 : 8,
    alpha: 0.6,
  });
  const p = sample(edge.geometry, (zone.low + zone.high) / 2);
  addLabel(
    layers.labels,
    id === 'coal' ? 'KOHLE ENTLADEN' : 'LADEZONE',
    p.x,
    p.y + 15,
    { size: 7, color: '#6d6747' },
  );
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
    !['eastBoundary', 'approach'].includes(id) &&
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

function labelBwWaterCrane({ layers, network }: WorldContext) {
  const site = waterCraneSites(network).find((site) => site.id === 'depot')!;
  addLabel(
    layers.labels,
    'WASSERKRAN · BW',
    site.ground.x - 12,
    site.ground.y + 7,
    { size: 5 },
  );
}

function drawPlatform(ctx: WorldContext) {
  const placements = stationPlatform(ctx.network);
  const layer = new Container();
  ctx.layers.world.addChildAt(
    layer,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  gpuLift(BED_TOP, () =>
    addStationPlatform(
      layer,
      placements.filter((p) => p.kind !== 'crossing'),
      { ...ctx.artwork.coal, ...ctx.artwork.platform },
    ),
  );
  ctx.element.dataset.platformObjects = String(placements.length);
  drawReceptionBuilding(ctx);
}

function drawPlatformCrossings(ctx: WorldContext) {
  const layer = new Container({
    eventMode: 'none',
    interactiveChildren: false,
  });
  gpuLift(RAIL_LEVEL - 0.075, () =>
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

function drawCrossingLabels({ network, layers }: WorldContext) {
  for (const c of network.crossings.filter((x) => !x.slip))
    addLabel(
      layers.labels,
      `${c.id} · WERKSKREUZUNG`,
      c.point.x - 65,
      c.point.y - 26,
      { size: 8 },
    );
}
