import type { Container } from 'pixi.js';
import type { Point } from '../shared/types';
import type { WorldContext } from './world-view-types';
import type { FrameDraw } from './world-view-overlays';
import {
  createEngineShed,
  createWaterTower,
  ENGINE_SHED_ROOF,
} from './depot-buildings-drawing';
import {
  DEPOT_APRON,
  ENGINE_SHED_SITE,
  WATER_TOWER_SITE,
  insideEngineShed,
} from './depot-sites';
import type { MaterialPalette } from './coal-materials';
import { createSandGround } from './sand-ground';

const roofs = new WeakMap<HTMLElement, Container>();

export function drawDepotBuildings(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const shed = createEngineShed(
    'complete',
    materials,
    ENGINE_SHED_SITE.angle,
    false,
  );
  shed.position.set(ENGINE_SHED_SITE.x, ENGINE_SHED_SITE.y);
  drawDepotApron(ctx, materials);
  const tower = createWaterTower(
    'complete',
    materials,
    WATER_TOWER_SITE.angle,
    false,
  );
  tower.position.set(WATER_TOWER_SITE.x, WATER_TOWER_SITE.y);
  const index = ctx.layers.world.getChildIndex(ctx.layers.rails) + 1;
  ctx.layers.world.addChildAt(shed, index);
  ctx.layers.world.addChildAt(tower, index);
  roofs.set(ctx.element, shed.getChildByLabel(ENGINE_SHED_ROOF)!);
  ctx.element.dataset.depotBuildings = 'engine-shed,water-tower';
  ctx.element.dataset.engineShedRoof = 'shown';
}

export function updateEngineShedRoof(
  element: HTMLElement,
  frame: FrameDraw,
  poses: (Point & { id: string })[],
) {
  const roof = roofs.get(element);
  if (!roof) return;
  const selection = frame.props.selection;
  const watched = [
    selection?.kind === 'vehicle' ? selection.id : null,
    element.dataset.follow || null,
  ];
  const hidden = poses.some(
    (p) => watched.includes(p.id) && insideEngineShed(p),
  );
  roof.visible = !hidden;
  element.dataset.engineShedRoof = hidden ? 'hidden' : 'shown';
}

function drawDepotApron(ctx: WorldContext, materials: MaterialPalette) {
  ctx.layers.world.addChildAt(
    createSandGround([DEPOT_APRON], materials, 'depot-apron'),
    ctx.layers.world.getChildIndex(ctx.layers.terrain) + 1,
  );
}
