import { eventToWorld } from './camera-transform';
import type { Point } from '../shared/types';
import type { WorldContext } from './world-view-types';
import type { Camera } from './world-view-camera';
import { boardCraneAt } from './board-crane-placement';
import { quarryAt } from './quarry-placement';

function selectedConsist(ctx: WorldContext, p: Point) {
  const { state, selection, mode } = ctx.props.current;
  const site = quarryAt(ctx.network, p) ?? boardCraneAt(ctx.network, p);
  if (
    mode !== 'select' ||
    selection?.kind !== 'vehicle' ||
    state.vehicles[selection.id]?.kind !== 'locomotive' ||
    !site
  )
    return null;
  const train = state.consists.find((c) => c.vehicleIds.includes(selection.id));
  return train && { train, site };
}
export function clickQuarry(ctx: WorldContext, p: Point) {
  const c = selectedConsist(ctx, p);
  if (!c) return false;
  ctx.props.current.onCommand({
    type: 'loadQuarry',
    consistId: c.train.id,
    track: c.site.edgeId,
  });
  return true;
}
export function hoverQuarry(
  ctx: WorldContext,
  camera: Camera,
  event: PointerEvent,
) {
  const c = selectedConsist(ctx, eventToWorld(camera.view, ctx.element, event));
  if (!c) return false;
  const name = c.site.industry.name;
  ctx.app.canvas.title = name + ' · offene Wagen nacheinander beladen';
  ctx.app.canvas.style.cursor = 'pointer';
  return true;
}
