import { streetPaths } from './worker-house-sites';
import { withDetail } from './modular/shape-detail';
import { addStreetLamps } from './world-view-lamps';
import { townModelsEnabled } from './town-house-profile';
import { urbanLamps } from './town-house-urban-blocks';
import { drawSettlementTownHouses } from './world-view-town-settlement';
import { townSettlementHouse } from './town-house-settlement';
import type { WorldContext } from './world-view-types';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import type { PlacedPart } from './modular/assembly';
import type { Camera } from './world-view-camera';
import { HEIGHT_SLANT, placeAssembly, point } from './modular/assembly';
import { placedWorkerHouseParts } from './worker-house-model';
import { settlementFurniture, settlementHouses } from './settlement-layout';
import type { Settlement } from '../levels/scenery';
import { scenePlan } from './scene-mode';
import { telegraphLines, telegraphParts } from './telegraph-line';
import type { Container } from './scene';
import { SIGN_BIAS, createLettering, wallSpec } from './lettering/lettering';
import { villageSigns } from './village-signs';
import { GOODS_SHED_STOCK_ID } from './village-goods-shed';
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
  keep: (p: PlacedPart) => boolean = () => true,
) {
  const model = createGpuModel(materials, site.z ?? 0);
  const parts = placedWorkerHouseParts(site.variant).filter(keep);
  parts.push(paths);
  model.setFaces(withDetail('building', () => assemblyFaces(parts)));
  model.place(site.x, site.y, site.angle);
  model.root.position.set(site.x, site.y);
  model.root.label = `scenery:worker-house:${site.variant}:gpu`;
  addSigns(model.root, site, villageSigns(site.variant));
  ctx.layers.scenery.addChild(model.root);
}

function addSigns(
  root: Container,
  site: { z?: number; angle: number },
  signs: VillageSign[],
) {
  if (!signs.length) return;
  const lettering = createLettering();
  for (const sign of signs) {
    const size = sign.size ?? 0.0115,
      local = point(sign.x ?? 0, sign.y, sign.z + (site.z ?? 0));
    lettering.add(
      {
        text: sign.text,
        font: 'serif',
        fill: sign.fill ?? 0xe6dcbf,
        letterSpacing: 2,
        anchor: [0.5, 0.5],
      },
      wallSpec(local, 0, sign.side ?? 1, size, size / HEIGHT_SLANT, SIGN_BIAS),
    );
  }
  lettering.mount(root, site.angle);
}

export function* drawWorldWorkerHouses(ctx: WorldContext) {
  const plan = scenePlan(ctx.network)?.settlement;
  if (!plan) return;
  const houses = settlementHouses(plan);
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  for (const site of plan.workers) {
    addHouse(ctx, materials, site, streetPaths(site));
    yield;
  }
  for (const site of houses.filter(
    (site) => !plan.urban || !townSettlementHouse(site, plan.urban),
  )) {
    addHouse(ctx, materials, site, frontPaths(site));
    yield;
  }
  if (plan.urban) yield* drawSettlementTownHouses(ctx, plan, plan.urban);
  for (const site of settlementFurniture(plan)) {
    addHouse(
      ctx,
      materials,
      site,
      site.front ? frontPaths(site.front) : NO_PATHS,
    );
    yield;
  }
  addLamps(ctx, materials, plan);
  ctx.element.dataset.workerHouseBuildings = String(
    plan.workers.length + houses.length,
  );
}

export const NO_PATHS: PlacedPart = {
  id: 'house:no-paths',
  origin: point(),
  position: point(),
  angle: 0,
  shapes: [],
};

function addLamps(
  ctx: WorldContext,
  materials: HouseMaterials,
  plan: Settlement,
) {
  addStreetLamps(ctx, materials, [
    ...plan.lamps,
    ...(plan.urban && townModelsEnabled() ? urbanLamps(plan.urban) : []),
  ]);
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

export function focusWorkerHouses(
  camera: Camera,
  network: WorldContext['network'],
) {
  const plan = scenePlan(network, true)?.settlement;
  const key = new URLSearchParams(location.search).get('ansicht');
  const views = plan?.views;
  if (!key || !views || !Object.hasOwn(views, key)) return;
  const view = views[key];
  camera.focus({ x: view.x, y: view.y }, view.zoom);
}

export function* drawTelegraphLines(ctx: WorldContext) {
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
    ctx.layers.scenery.addChild(model.root);
    yield;
  }
  ctx.element.dataset.telegraphPoles = String(
    lines.reduce((sum, line) => sum + line.length, 0),
  );
}

export function drawGoodsShed(
  ctx: WorldContext,
  site: import('./object-placement').BuildingSite,
) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  addHouse(
    ctx,
    materials,
    { variant: 'goods-shed', ...site },
    NO_PATHS,
    (p) => p.id !== GOODS_SHED_STOCK_ID,
  );
}
