import { drawRoundhouse, roundhouses } from './roundhouse';
import { groundLevel } from '../simulation/track-height';
import { gpuLift } from './gpu/gpu-routing';
import { setShedOccupied } from './gpu/gpu-daylight';
import type { Container } from './scene';
import type { Point } from '../shared/types';
import type { WorldContext } from './world-view-types';
import type { FrameDraw } from './world-view-overlays';
import {
  createEngineShed,
  createWaterTower,
  ENGINE_SHED_ROOF,
} from './depot-buildings-drawing';
import {
  WATER_TOWER_SITE,
  engineShedSite,
  insideEngineShed,
} from './depot-sites';
import type { ShedSite } from './depot-sites';
import { depotApron } from './depot-apron';

const roofs = new WeakMap<HTMLElement, { roof: Container; site: ShedSite }>();

function waterTower(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const tower = createWaterTower(
    'complete',
    materials,
    WATER_TOWER_SITE.angle,
    false,
  );
  tower.position.set(WATER_TOWER_SITE.x, WATER_TOWER_SITE.y);
  return tower;
}

export function drawDepotBuildings(ctx: WorldContext) {
  if (ctx.network.engineShed?.stalls === 5) return drawRoundhouse(ctx);
  const site = engineShedSite(ctx.network);
  if (!site) return;
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const shed = gpuLift(groundLevel(ctx.network, site), () =>
    createEngineShed(site.variant, materials, site.angle, false),
  );
  shed.position.set(site.x, site.y);
  const tower = site.variant === 'complete' ? waterTower(ctx) : null;
  const index = ctx.layers.world.getChildIndex(ctx.layers.rails) + 1;
  ctx.layers.world.addChildAt(shed, index);
  if (tower) ctx.layers.world.addChildAt(tower, index);
  else
    ctx.layers.world.addChildAt(
      gpuLift(groundLevel(ctx.network, site), () =>
        depotApron(ctx.network, site, materials),
      ),
      index,
    );
  roofs.set(ctx.element, {
    roof: shed.getChildByLabel(ENGINE_SHED_ROOF)!,
    site,
  });
  ctx.element.dataset.depotBuildings = tower
    ? 'engine-shed,water-tower'
    : 'engine-shed';
  ctx.element.dataset.engineShedRoof = 'shown';
}

export const depotShedSite = (element: HTMLElement) =>
  roofs.get(element)?.site ?? null;

export function updateEngineShedRoof(
  element: HTMLElement,
  frame: FrameDraw,
  poses: (Point & { id: string })[],
) {
  const round = roundhouses.get(element);
  if (round) return round(frame, poses);
  const entry = roofs.get(element);
  if (!entry) return;
  const { roof, site } = entry;
  const selection = frame.props.selection;
  const watched = [
    selection?.kind === 'vehicle' ? selection.id : null,
    element.dataset.follow || null,
  ];
  const inside = poses.filter((p) => insideEngineShed(p, site));
  setShedOccupied(inside.length > 0);
  const hidden = inside.some((p) => watched.includes(p.id));
  roof.visible = !hidden;
  element.dataset.engineShedRoof = hidden ? 'hidden' : 'shown';
}
