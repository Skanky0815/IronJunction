import { clickQuarry } from './world-view-quarry-pointer';
import { pickSelection, pickVehicle, trackHit } from './world-view-pick';
import { hoverPointer, resetPointer } from './world-view-hover';
import { clickHandSwitch } from './world-view-hand-switch-pointer';
import { clickCoaling } from './world-view-coal-pointer';
import { clickCoupler } from './world-view-couplers';
import { clickWaterCrane } from './world-view-crane-pointer';
import type { Point } from '../shared/types';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

type DragStart = { x: number; y: number; tx: number; ty: number };
type Drag = { down: DragStart | null; dragged: boolean };

export function attachPointerInput(ctx: WorldContext, camera: Camera) {
  const { app } = ctx;
  const { view } = camera;
  const drag: Drag = { down: null, dragged: false };
  app.canvas.addEventListener('pointerdown', (e: PointerEvent) => {
    drag.down = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty };
    drag.dragged = false;
    app.canvas.setPointerCapture(e.pointerId);
  });
  app.canvas.addEventListener('pointermove', (e: PointerEvent) => {
    dragCamera(drag, camera, e);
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

function dragCamera(drag: Drag, camera: Camera, e: PointerEvent) {
  const { down } = drag;
  if (!down) return;
  const dx = e.clientX - down.x,
    dy = e.clientY - down.y;
  if (Math.hypot(dx, dy) > 4) drag.dragged = true;
  if (!drag.dragged) return;
  camera.follow.set(null);
  camera.view.tx = down.tx + dx;
  camera.view.ty = down.ty + dy;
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
  const { scale, tx, ty } = view;
  const rect = ctx.element.getBoundingClientRect(),
    p = {
      x: (e.clientX - rect.left - tx) / scale,
      y: (e.clientY - rect.top - ty) / scale,
    };
  const props = ctx.props.current,
    s = props.state;
  if (props.mode === 'pick') return clickPick(ctx, p, scale);
  if (clickQuarry(ctx, p)) return;
  if (clickCoupler(ctx, p, scale)) return;
  if (e.button === 0 && clickHandSwitch(ctx, p, scale))
    return camera.follow.set(null);
  if (clickWaterCrane(ctx, p, scale) || clickCoaling(ctx, p)) return;
  if (clickDriveGoal(ctx, p, scale)) return;
  const selection = pickSelection(s, p, scale);
  camera.follow.set(selection?.kind === 'vehicle' ? selection.id : null);
  props.onSelect(selection);
}

function clickDriveGoal(ctx: WorldContext, p: Point, scale: number) {
  const props = ctx.props.current;
  if (props.mode !== 'route' || !props.consistId) return false;
  const hit = trackHit(props.state, p);
  if (hit && hit.separation < 18 / scale)
    props.onCommand({
      type: 'driveTo',
      consistId: props.consistId,
      edgeId: hit.edge.id,
      distance: hit.distance,
    });
  return true;
}

function clickPick(ctx: WorldContext, p: Point, scale: number) {
  const { state, onPick } = ctx.props.current;
  const vehicle = pickVehicle(state, p, scale, 9);
  if (vehicle?.kind === 'vehicle')
    return onPick?.({ kind: 'vehicle', id: vehicle.id });
  const hit = trackHit(state, p);
  if (hit && hit.separation < 18 / scale)
    onPick?.({ kind: 'track', edgeId: hit.edge.id, distance: hit.distance });
}

function endDrag(
  ctx: WorldContext,
  camera: Camera,
  drag: Drag,
  event: PointerEvent,
) {
  if (!drag.down) return;
  drag.down = null;
  const moved = drag.dragged;
  drag.dragged = false;
  if (!moved) click(ctx, camera, event);
  hoverPointer(ctx, camera, event);
}
