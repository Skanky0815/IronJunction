import { waterCraneSites } from '../simulation/water-cranes';
import { INDUSTRY_AREAS } from './industry-areas';
import { Graphics } from 'pixi.js';
import type { Network } from '../shared/types';
import { sample } from '../simulation/geometry';
import { addSceneryArtwork } from './scenery-art';
import { drawTrackwork } from './tracks/trackwork';
import { drawWireRuns, wireRuns } from './wires';
import { addLabel } from './world-view-setup';
import type { LabelStyle } from './world-view-setup';
import {
  drawBuilding,
  drawEngineShed,
  drawIndustryYards,
  drawLandscape,
  drawStationApron,
} from './world-view-terrain';
import { plantWoodland } from './world-view-trees';
import type { WorldContext } from './world-view-types';

const AREA_LABEL = { color: '#3d5140', bold: true };
const DIRECTION_LABEL = { size: 10, color: '#496343', bold: true };
const PLACE_LABELS: [string, number, number, LabelStyle][] = [
  ['F A L K E N R I E D', 455, 172, { size: 18, color: '#3e553e', bold: true }],
  ['RANGIERBAHNHOF', 496, 198, { size: 9 }],
  ['SÄGEWERK', 1510, 108, { size: 11, ...AREA_LABEL }],
  ['SCHOTTERWERK', 1645, 477, { size: 11, ...AREA_LABEL }],
  ['LOKSCHUPPEN', -343, 420, { size: 10, ...AREA_LABEL }],
  ['Reparatur · Kohle · Wasser', -343, 434, { size: 7 }],
  ['VERSORGUNGSSTAND', -330, 512, { size: 7 }],
  ['NACH WESTHAFEN', 60, 305, { size: 9 }],
  ['NACH LINDENAU →', 1520, 305, { size: 9 }],
  ['BAHNSTEIG', 545, 354, { size: 6 }],
];

export function drawStaticLayout(ctx: WorldContext) {
  const { layers, network } = ctx;
  const runs = wireRuns(network);
  drawWireRuns(layers.wires, runs);
  drawLandscape(layers.terrain);
  plantWoodland(ctx);
  drawStationApron(layers.terrain);
  drawEngineShed(layers.terrain);
  labelBwWaterCrane(ctx);
  drawIndustryBuildings(ctx);
  drawIndustryYards(ctx);
  for (const [text, x, y, style] of PLACE_LABELS)
    addLabel(layers.labels, text, x, y, style);
  drawLoadingZones(ctx);
  drawTrackwork(network, layers.rails);
  for (const c of network.crossings)
    addLabel(
      layers.labels,
      `${c.id} · WERKSKREUZUNG`,
      c.point.x - 65,
      c.point.y - 26,
      { size: 8 },
    );
  drawTrackEnds(network, layers.rails);
  addLabel(layers.labels, 'WESTHAFEN ←', -730, 327, DIRECTION_LABEL);
  addLabel(layers.labels, '→ LINDENAU', 2480, 327, DIRECTION_LABEL);
  for (const box of network.interlockings) drawInterlockingBox(ctx, box.point);
  return runs;
}

function drawIndustryBuildings({ layers, artwork }: WorldContext) {
  const { scenery, terrain } = layers;
  for (const a of INDUSTRY_AREAS)
    if (!addSceneryArtwork(scenery, artwork.scenery, a.art, a.x, a.y, a.w, a.h))
      drawBuilding(terrain, a.x, a.y, [a.w, a.h], a.color);
}

function drawLoadingZones({ layers, network }: WorldContext) {
  const { terrain } = layers;
  for (const id of ['saw', 'mine']) {
    const edge = network.edges[id];
    const start = edge.geometry.length - 120;
    for (let d = start; d <= edge.geometry.length - 2; d += 2) {
      const p = sample(edge.geometry, d);
      if (d === start) terrain.moveTo(p.x, p.y);
      else terrain.lineTo(p.x, p.y);
    }
    terrain.stroke({ color: 0xd9bf78, width: 8, alpha: 0.6 });
    const p = sample(edge.geometry, edge.geometry.length - 65);
    addLabel(layers.labels, 'LADEZONE', p.x, p.y + 15, {
      size: 7,
      color: '#6d6747',
    });
  }
}

function isTrackEnd(network: Network, id: string) {
  return (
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
  const boxGraphic = new Graphics();
  scenery.addChild(boxGraphic);
  boxGraphic.rect(x - 13, y - 8, 30, 22).fill({ color: 0x344735, alpha: 0.18 });
  boxGraphic
    .rect(x - 16, y - 12, 32, 23)
    .fill(0xc8bd98)
    .stroke({ color: 0x67735f, width: 1 });
  boxGraphic.poly([x - 20, y - 12, x, y - 21, x + 20, y - 12]).fill(0x865b43);
  boxGraphic.rect(x - 12, y - 8, 10, 9).fill(0x68878a);
  boxGraphic.rect(x + 2, y - 8, 10, 9).fill(0x68878a);
  boxGraphic.rect(x - 11, y + 3, 4, 8).fill(0x6a705b);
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
