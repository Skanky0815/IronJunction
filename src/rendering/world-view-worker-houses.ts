import { addLightPools, SIDEWALK } from './world-view-light-pools';
import { townModelsEnabled } from './town-house-profile';
import { URBAN_LAMPS } from './town-house-urban-blocks';
import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { drawSettlementTownHouses } from './world-view-town-settlement';
import { townSettlementHouse } from './town-house-settlement';
import type { WorldContext } from './world-view-types';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import type { PlacedPart } from './modular/assembly';
import type { Camera } from './world-view-camera';
import { placeAssembly, point } from './modular/assembly';
import { placedWorkerHouseParts } from './worker-house-model';
import { WORKER_HOUSE_SITES } from './worker-house-sites';
import {
  SETTLEMENT_FURNITURE,
  SETTLEMENT_HOUSES,
  SETTLEMENT_LAMPS,
} from './settlement-layout';
import { lampPart } from './platform-furniture';
import { telegraphLines, telegraphParts } from './telegraph-line';
import { Text } from 'pixi.js';
import { liveDecal, wallSpec } from './live-decals';
import { villageSigns } from './village-signs';
import { GOODS_SHED_SITE } from './village-goods-shed';
import type { VillageSign } from './village-signs';
import type { SettlementHouse } from './settlement-layout';
import type { WorkerHouseVariant } from './worker-house-layout';
import { box } from './platform-primitives';

type HouseMaterials = WorldContext['artwork']['coal'];

export function addHouse(
  ctx: WorldContext,
  materials: HouseMaterials,
  site: {
    variant: WorkerHouseVariant;
    x: number;
    y: number;
    angle: number;
    z?: number;
  },
  paths: PlacedPart,
) {
  const model = createGpuModel(materials, site.z ?? 0);
  const parts = placedWorkerHouseParts(site.variant);
  parts.push(paths);
  model.setFaces(assemblyFaces(parts));
  model.place(site.x, site.y, site.angle);
  model.root.position.set(site.x, site.y);
  model.root.label = `scenery:worker-house:${site.variant}:gpu`;
  model.root.eventMode = 'none';
  for (const sign of villageSigns(site.variant))
    model.root.addChild(
      signLettering({ ...sign, z: sign.z + (site.z ?? 0) }, site.angle),
    );
  ctx.layers.scenery.addChild(model.root);
}

function signLettering(sign: VillageSign, angle: number) {
  const text = new Text({
    text: sign.text,
    style: {
      fontFamily: 'Georgia, serif',
      fontSize: 32,
      fill: sign.fill ?? 0xe6dcbf,
      letterSpacing: 2,
    },
  });
  text.anchor.set(0.5);
  const local = point(sign.x ?? 0, sign.y, sign.z),
    size = sign.size ?? 0.0115;
  liveDecal(text, wallSpec(local, 0, sign.side ?? 1, size, size / 0.55), angle);
  return text;
}

export function drawWorldWorkerHouses(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  for (const site of WORKER_HOUSE_SITES)
    addHouse(ctx, materials, site, streetPaths(site));
  for (const site of SETTLEMENT_HOUSES.filter(
    (site) => !townSettlementHouse(site),
  ))
    addHouse(ctx, materials, site, frontPaths(site));
  drawSettlementTownHouses(ctx);
  for (const site of SETTLEMENT_FURNITURE)
    addHouse(
      ctx,
      materials,
      site,
      site.front ? frontPaths(site.front) : NO_PATHS,
    );
  addLamps(ctx, materials);
  ctx.element.dataset.workerHouseBuildings = String(
    WORKER_HOUSE_SITES.length + SETTLEMENT_HOUSES.length,
  );
}

const NO_PATHS: PlacedPart = {
  id: 'house:no-paths',
  origin: point(),
  position: point(),
  angle: 0,
  shapes: [],
};

function addLamps(ctx: WorldContext, materials: HouseMaterials) {
  const create = createGpuStaticTemplate(
    assemblyFaces(
      placeAssembly({ id: 'street-lamp', parts: [lampPart(false)] }, {}),
    ),
    materials,
  );
  const sites = [
    ...SETTLEMENT_LAMPS,
    ...(townModelsEnabled() ? URBAN_LAMPS : []),
  ];
  addLightPools(
    ctx,
    sites.map((p) => ({ ...p, z: SIDEWALK })),
  );
  for (const p of sites) {
    const model = create();
    model.place(p.x, p.y, 0);
    model.root.position.set(p.x, p.y);
    model.root.label = 'scenery:street-lamp:gpu';
    model.root.eventMode = 'none';
    ctx.layers.scenery.addChild(model.root);
  }
}

function frontPaths(
  site: Pick<SettlementHouse, 'doors' | 'yard' | 'depth'>,
): PlacedPart {
  const length = site.yard + 0.4;
  return {
    id: 'house:front-paths',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: site.doors.map((x) => ({
      ...box(
        x - 0.6,
        site.depth / 2,
        0.008,
        1.2,
        length,
        0.012,
        0xb4a581,
        'platformGravel',
      ),
      underlay: true,
    })),
  };
}

function streetPaths(site: (typeof WORKER_HOUSE_SITES)[number]): PlacedPart {
  return {
    id: 'house:street-paths',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: site.paths.map((x) => ({
      ...box(
        x - 0.6,
        site.gate,
        0.008,
        1.2,
        225 - site.y - site.gate,
        0.012,
        0xb4a581,
        'platformGravel',
      ),
      underlay: true,
    })),
  };
}

export function focusWorkerHouses(camera: Camera) {
  if (new URLSearchParams(location.search).get('ansicht') === 'bahnhofsplatz')
    camera.focus({ x: 569, y: 280 }, 6);
  if (new URLSearchParams(location.search).get('ansicht') === 'stadt')
    camera.focus({ x: 569, y: 210 }, 3.2);
  if (new URLSearchParams(location.search).get('ansicht') === 'bahnarbeiter')
    camera.focus({ x: 568, y: 210 }, 8);
}

export function drawTelegraphLines(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform },
    lines = telegraphLines(ctx.network);
  for (const line of lines) {
    const model = createGpuModel(materials);
    model.setFaces(
      assemblyFaces(
        placeAssembly({ id: 'telegraph', parts: telegraphParts(line) }, {}),
      ),
    );
    model.root.label = 'scenery:telegraph-line:gpu';
    model.root.eventMode = 'none';
    ctx.layers.scenery.addChild(model.root);
  }
  ctx.element.dataset.telegraphPoles = String(
    lines.reduce((sum, line) => sum + line.length, 0),
  );
}

export function drawGoodsShed(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  addHouse(
    ctx,
    materials,
    { variant: 'goods-shed', ...GOODS_SHED_SITE },
    NO_PATHS,
  );
  ctx.element.dataset.goodsShedBuilding = 'complete';
}
