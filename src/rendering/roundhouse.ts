import { tableCenter, STALLS } from '../simulation/turntable';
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
export function drawRoundhouse(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const center = tableCenter(ctx.network);
  const table = createTurntable(materials);
  const world = ctx.layers.world;
  const index = world.getChildIndex(ctx.layers.rails) + 1;
  const bays = STALLS.map((i) => {
    const site = singleShedSite('stall' + i, ctx.network);
    const shed = createEngineShed('single', materials, site.angle, false);
    shed.position.set(site.x, site.y);
    world.addChildAt(shed, index);
    return { site, roof: shed.getChildByLabel(ENGINE_SHED_ROOF)! };
  });
  world.addChildAt(depotApron(ctx.network, bays[2].site, materials), index);
  table.root.position.set(center.x, center.y);
  world.addChildAt(table.root, index);
  ctx.element.dataset.depotBuildings = 'turntable,engine-shed-5';
  roundhouses.set(ctx.element, (frame, poses) => {
    table.rotate(frame.s.turntable!.angle);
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
  });
}
