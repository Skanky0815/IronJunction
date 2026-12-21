import { tablePlan } from '../simulation/level-depot';
import { tableCenter } from '../simulation/turntable';
import { createTurntable } from './turntable-model';
import { singleShedSite, insideEngineShed } from './depot-sites';
import { createEngineShed, ENGINE_SHED_ROOF } from './depot-buildings-drawing';
import type { WorldContext } from './world-view-types';
import type { FrameDraw } from './world-view-overlays';
import type { Point } from '../shared/types';
import { setShedOccupied } from './gpu/gpu-daylight';
import { depotApron } from './depot-apron';

type Update = (frame: FrameDraw, poses: (Point & { id: string })[]) => void;
export const roundhouses = new WeakMap<HTMLElement, Update>();
export function drawRoundhouse(ctx: WorldContext, apron?: Point[]) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const center = tableCenter(ctx.network);
  const plan = tablePlan(ctx.network);
  const table = createTurntable(materials, 0, plan.radius);
  const world = ctx.layers.world;
  const index = world.getChildIndex(ctx.layers.rails) + 1;
  const bays = plan.bays
    .filter((bay) => !bay.outdoor)
    .map(({ track, angle }) => {
      const site = singleShedSite(track, ctx.network);
      const shed = createEngineShed('single', materials, site.angle, false);
      shed.position.set(site.x, site.y);
      world.addChildAt(shed, index);
      return { angle, site, roof: shed.getChildByLabel(ENGINE_SHED_ROOF)! };
    });
  const centerBay = bays.find((b) => b.angle === 0) ?? bays[0];
  if (centerBay)
    world.addChildAt(
      depotApron(ctx.network, centerBay.site, materials, apron),
      index,
    );
  table.root.position.set(center.x, center.y);
  world.addChildAt(table.root, index);
  ctx.element.dataset.depotBuildings = 'turntable,engine-shed-' + bays.length;
  roundhouses.set(ctx.element, (frame, poses) => {
    table.rotate(frame.s.turntable!.angle);
    updateRoofs(ctx, bays, frame, poses);
  });
}
function updateRoofs(
  ctx: WorldContext,
  bays: {
    site: ReturnType<typeof singleShedSite>;
    roof: { visible: boolean };
  }[],
  frame: FrameDraw,
  poses: (Point & { id: string })[],
) {
  const selected = frame.props.selection?.id;
  let occupied = false;
  for (const { site, roof } of bays) {
    const inside = poses.filter((p) => insideEngineShed(p, site));
    occupied ||= inside.length > 0;
    roof.visible = !inside.some(
      (p) => p.id === selected || p.id === ctx.element.dataset.follow,
    );
  }
  setShedOccupied(occupied);
}
