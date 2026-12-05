import { drawWorldWireRoutes } from './world-view-wires';
import { interlockingBounds } from './scenery-layout';
import { drawWorldQuarry } from './world-view-quarry';
import { drawWorldSawmill } from './world-view-sawmill';
import { createGpuStation } from './gpu/gpu-station';
import { drawWorldBlockPost } from './world-view-block-posts';
import { drawWorldSignalBox } from './world-view-signal-boxes';
import { stationPlatform } from './platform-model';
import { addStationPlatform } from './platform-drawing';
import { coalDeliveryZone } from '../simulation/coal-sites';
import { waterCraneSites } from '../simulation/water-cranes';
import { INDUSTRY_AREAS } from './industry-areas';
import { Container, Graphics } from 'pixi.js';
import type { Network } from '../shared/types';
import { sample } from '../simulation/geometry';
import { addSceneryArtwork } from './scenery-art';
import { drawMapTrackwork } from './tracks/map-trackwork';
import { wireRuns } from './wires';
import { addLabel } from './world-view-setup';
import type { LabelStyle } from './world-view-setup';
import {
  drawBuilding,
  drawEngineShed,
  drawLandscape,
} from './world-view-terrain';
import { plantWoodland } from './world-view-trees';
import { sceneryEnabled } from './scene-mode';
import { drawDepotBuildings } from './world-view-depot';
import { drawSignalSockets } from './world-view-signal-sockets';
import { gpuLift } from './gpu/gpu-routing';
import { BED_TOP, RAIL_LEVEL } from './track-style';
import type { WorldContext } from './world-view-types';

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
  const { layers, network } = ctx;
  const runs = wireRuns(network);
  drawWorldWireRoutes(ctx, runs);
  drawLandscape(layers.terrain);
  if (sceneryEnabled()) plantWoodland(ctx);
  drawPlatform(ctx);
  drawEngineShed(layers.scenery);
  drawDepotBuildings(ctx);
  labelBwWaterCrane(ctx);
  drawIndustryBuildings(ctx);
  drawWorldSawmill(ctx);
  drawWorldQuarry(ctx);
  for (const [text, x, y, style] of PLACE_LABELS)
    addLabel(layers.labels, text, x, y, style);
  drawLoadingZones(ctx);
  drawMapTrackwork(ctx);
  drawPlatformCrossings(ctx);
  drawCrossingLabels(ctx);
  drawTrackEnds(network, layers.rails);
  addLabel(layers.labels, 'WESTHAFEN ←', -1190, 327, DIRECTION_LABEL);
  addLabel(layers.labels, '→ LINDENAU', 2480, 327, DIRECTION_LABEL);
  drawInterlockingBuildings(ctx);
  drawSignalSockets(ctx);
  return runs;
}

function drawInterlockingBuildings(ctx: WorldContext) {
  for (const box of ctx.network.interlockings)
    if (!drawWorldBlockPost(ctx, box) && !drawWorldSignalBox(ctx, box))
      drawInterlockingBox(ctx, box.point);
}

function drawIndustryBuildings({ layers, artwork }: WorldContext) {
  const { scenery, terrain } = layers;
  for (const a of INDUSTRY_AREAS.filter(
    (a) => a.id !== 'saw' && a.id !== 'mine',
  ))
    if (!addSceneryArtwork(scenery, artwork.scenery, a.art, a.x, a.y, a.w, a.h))
      drawBuilding(terrain, a.x, a.y, [a.w, a.h], a.color);
}

function drawLoadingZones(ctx: WorldContext) {
  for (const id of ['saw', 'mine', 'coal']) drawLoadingZone(ctx, id);
}
function drawLoadingZone({ layers, network }: WorldContext, id: string) {
  const { terrain } = layers,
    edge = network.edges[id];
  const zone =
    id === 'coal'
      ? coalDeliveryZone(network)
      : { low: edge.geometry.length - 120, high: edge.geometry.length - 2 };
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

function drawInterlockingBox(
  { layers, artwork }: WorldContext,
  { x, y }: { x: number; y: number },
) {
  const { scenery } = layers;
  if (
    addSceneryArtwork(
      scenery,
      artwork.scenery,
      'interlocking',
      x - 6,
      y - 4,
      12,
      8,
    )
  )
    return;
  drawInterlockingFallback(scenery, x, y);
}

function drawInterlockingFallback(scenery: Container, x: number, y: number) {
  const boxGraphic = new Graphics();
  scenery.addChild(boxGraphic);
  boxGraphic
    .rect(x - 16, y - 12, 32, 23)
    .fill(0xc8bd98)
    .stroke({ color: 0x67735f, width: 1 });
  boxGraphic.poly([x - 20, y - 12, x, y - 21, x + 20, y - 12]).fill(0x865b43);
  boxGraphic.rect(x - 12, y - 8, 10, 9).fill(0x68878a);
  boxGraphic.rect(x + 2, y - 8, 10, 9).fill(0x68878a);
  boxGraphic.rect(x - 11, y + 3, 4, 8).fill(0x6a705b);
  const bounds = interlockingBounds({ x, y });
  boxGraphic.pivot.set(x, y - 5);
  boxGraphic.position.set(x, y);
  boxGraphic.scale.set(bounds.width / 40, bounds.height / 32);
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
