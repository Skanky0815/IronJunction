import { eventToWorld } from './camera-transform';
import { hoverQuarry } from './world-view-quarry-pointer';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';
import { hoverCoupler } from './world-view-couplers';
import { hoverHandSwitch } from './world-view-hand-switch-pointer';
import { hoverWaterCrane } from './world-view-crane-pointer';
import { hoverCoaling } from './world-view-coal-pointer';
import { pickSelection, pickVehicle, trackHit } from './world-view-pick';
import { falkenriedFacilities } from './world-view-level';

export function resetPointer(ctx: WorldContext) {
  ctx.app.canvas.title = '';
  ctx.app.canvas.style.cursor = '';
  ctx.element.dataset.hoveredCoupler = '';
}

export function hoverPointer(
  ctx: WorldContext,
  camera: Camera,
  event: PointerEvent,
) {
  resetPointer(ctx);
  const { scale } = camera.view;
  const p = eventToWorld(camera.view, ctx.element, event);
  const { state, mode } = ctx.props.current;
  const facilities = falkenriedFacilities();
  if (
    mode !== 'pick' &&
    ((facilities && hoverQuarry(ctx, camera, event)) ||
      hoverCoupler(ctx, camera, event) ||
      hoverHandSwitch(ctx, camera, event) ||
      (facilities &&
        (hoverWaterCrane(ctx, camera, event) ||
          hoverCoaling(ctx, camera, event))))
  )
    return;
  if (mode !== 'select') {
    const track = trackHit(state, p);
    const hit = mode === 'pick' && pickVehicle(state, p, scale, 9);
    ctx.app.canvas.style.cursor =
      hit || (track && track.separation < 18 / scale) ? 'pointer' : 'crosshair';
  } else if (pickSelection(state, p, scale))
    ctx.app.canvas.style.cursor = 'pointer';
}
