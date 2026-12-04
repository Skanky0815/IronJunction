import type { Point } from '../shared/types';
import type { WorldContext } from './world-view-types';
import type { Camera } from './world-view-camera';
import { containsQuarry } from './quarry-placement';

function selectedConsist(ctx: WorldContext, p: Point) {
  const { state, selection, mode } = ctx.props.current;
  if (
    mode !== 'select' ||
    selection?.kind !== 'vehicle' ||
    state.vehicles[selection.id]?.kind !== 'locomotive' ||
    !containsQuarry(state.network, p)
  )
    return null;
  return state.consists.find((c) => c.vehicleIds.includes(selection.id));
}
export function clickQuarry(ctx: WorldContext, p: Point) {
  const c = selectedConsist(ctx, p);
  if (!c) return false;
  ctx.props.current.onCommand({ type: 'loadQuarry', consistId: c.id });
  return true;
}
export function hoverQuarry(
  ctx: WorldContext,
  camera: Camera,
  event: PointerEvent,
) {
  const { scale, tx, ty } = camera.view,
    rect = ctx.element.getBoundingClientRect();
  const c = selectedConsist(ctx, {
    x: (event.clientX - rect.left - tx) / scale,
    y: (event.clientY - rect.top - ty) / scale,
  });
  if (!c) return false;
  ctx.app.canvas.title = 'Schotterwerk · offene Wagen nacheinander beladen';
  ctx.app.canvas.style.cursor = 'pointer';
  return true;
}
