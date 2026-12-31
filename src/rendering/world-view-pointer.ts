import { outdoorPointer } from './world-view-outdoor';
import { sandPointer } from './world-view-sand';
import { commitRotation, turnView } from './world-view-rotation';
import { eventToWorld } from './camera-transform';
import { clickQuarry } from './world-view-quarry-pointer';
import { pickSelection } from './world-view-pick';
import { hoverPointer, resetPointer } from './world-view-hover';
import { clickHandSwitch } from './world-view-hand-switch-pointer';
import { clickCoaling } from './world-view-coal-pointer';
import { clickCoupler } from './world-view-couplers';
import { clickWaterCrane } from './world-view-crane-pointer';
import {
  hasCoaling,
  hasPointLoader,
  hasWaterCrane,
} from './world-view-facilities';
import type { Point } from '../shared/types';
import type { Camera } from './world-view-camera';
import { mapPickAt } from './map-pick-target';
import type { WorldContext } from './world-view-types';

type DragStart = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  turn: { rotation: number; elevation: number; center: Point } | null;
};
type Drag = { down: DragStart | null; dragged: boolean };

export function attachPointerInput(ctx: WorldContext, camera: Camera) {
  const { app } = ctx;
  const drag: Drag = { down: null, dragged: false };
  app.canvas.addEventListener('pointerdown', (e: PointerEvent) =>
    startDrag(ctx, camera, drag, e),
  );
  app.canvas.addEventListener('pointermove', (e: PointerEvent) => {
    dragCamera(ctx, drag, camera, e);
    if (drag.dragged) app.canvas.style.cursor = 'grabbing';
    else hoverPointer(ctx, camera, e);
  });
  app.canvas.addEventListener('pointerup', (e: PointerEvent) =>
    endDrag(ctx, camera, drag, e),
  );
  app.canvas.addEventListener('pointercancel', () => {
    drag.down = null;
    drag.dragged = false;
    resetPointer(ctx);
  });
  app.canvas.addEventListener('pointerleave', () => {
    if (!drag.down) resetPointer(ctx);
  });
  attachWheelZoom(ctx, camera);
  app.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}

function dragCamera(
  ctx: WorldContext,
  drag: Drag,
  camera: Camera,
  e: PointerEvent,
) {
  const { down } = drag;
  if (!down) return;
  const dx = e.clientX - down.x,
    dy = e.clientY - down.y;
  if (Math.hypot(dx, dy) > 4) drag.dragged = true;
  if (!drag.dragged) return;
  if (down.turn)
    return turnView(
      ctx,
      camera,
      down.turn.rotation + dx * 0.006,
      down.turn.center,
      down.turn.elevation + dy * 0.004,
    );
  camera.follow.set(null);
  camera.view.tx = down.tx + dx;
  camera.view.ty = down.ty + dy / camera.view.squash;
  camera.apply();
}

function attachWheelZoom({ app, element }: WorldContext, camera: Camera) {
  const wheel = (e: WheelEvent) => {
    e.preventDefault();
    const rect = element.getBoundingClientRect();
    camera.zoom(
      Math.exp(-e.deltaY * 0.001),
      e.clientX - rect.left,
      e.clientY - rect.top,
    );
  };
  app.canvas.addEventListener('wheel', wheel, { passive: false });
}

function click(ctx: WorldContext, camera: Camera, e: PointerEvent) {
  const { view } = camera;
  const { scale } = view;
  const p = eventToWorld(view, ctx.element, e);
  const props = ctx.props.current,
    s = props.state;
  if (
    props.mode === 'route' &&
    e.button === 0 &&
    clickHandSwitch(ctx, p, scale)
  )
    return camera.follow.set(null);
  if (props.mode !== 'select') return clickPick(ctx, p, scale);
  if (hasPointLoader(ctx.network) && clickQuarry(ctx, p)) return;
  if (clickCoupler(ctx, p, view)) return;
  if (e.button === 0 && clickHandSwitch(ctx, p, scale))
    return camera.follow.set(null);
  if (clickService(ctx, p, scale)) return;
  props.onSelect(pickSelection(s, p, scale));
}

function clickService(ctx: WorldContext, p: Point, scale: number) {
  return (
    outdoorPointer(ctx, p, scale, true) ||
    sandPointer(ctx, p, scale, true) ||
    (hasWaterCrane(ctx.network) && clickWaterCrane(ctx, p, scale)) ||
    (hasCoaling(ctx.network) && clickCoaling(ctx, p))
  );
}

function clickPick(ctx: WorldContext, p: Point, scale: number) {
  const { state, onPick } = ctx.props.current;
  const pick = mapPickAt(state, p, scale);
  if (pick) onPick?.(pick);
}

function endDrag(
  ctx: WorldContext,
  camera: Camera,
  drag: Drag,
  event: PointerEvent,
) {
  if (!drag.down) return;
  const { turn } = drag.down;
  drag.down = null;
  const moved = drag.dragged;
  drag.dragged = false;
  if (turn && !moved && ctx.props.current.mode === 'pick')
    return void ctx.props.current.onCancelPick?.();
  if (turn) return void (moved && commitRotation(ctx, camera));
  if (!moved) click(ctx, camera, event);
  hoverPointer(ctx, camera, event);
}

function startDrag(
  ctx: WorldContext,
  camera: Camera,
  drag: Drag,
  e: PointerEvent,
) {
  const { app } = ctx;
  const { view } = camera;
  const turn =
    e.button === 2
      ? {
          rotation: view.rotation,
          elevation: view.elevation,
          center: eventToWorld(view, ctx.element, e),
        }
      : null;
  drag.down = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty, turn };
  drag.dragged = false;
  app.canvas.setPointerCapture(e.pointerId);
}
