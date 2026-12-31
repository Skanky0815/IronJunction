import { outdoorPointer, outdoorAction } from './world-view-outdoor';
import { sandPointer } from './world-view-sand';
import { eventToWorld } from './camera-transform';
import { hoverQuarry } from './world-view-quarry-pointer';
import type { Camera } from './world-view-camera';
import type { PointerAction, WorldContext } from './world-view-types';
import { hoverCoupler, hoveredCouplerAction } from './world-view-couplers';
import { hoverHandSwitch } from './world-view-hand-switch-pointer';
import { hoverWaterCrane } from './world-view-crane-pointer';
import { hoverCoaling } from './world-view-coal-pointer';
import { pickSelection } from './world-view-pick';
import { mapPickAt } from './map-pick-target';
import type { Point } from '../shared/types';
import {
  hasCoaling,
  hasPointLoader,
  hasWaterCrane,
} from './world-view-facilities';

export function resetPointer(ctx: WorldContext) {
  ctx.app.canvas.title = '';
  ctx.app.canvas.style.cursor = '';
  ctx.element.dataset.hoveredCoupler = '';
  ctx.element.dataset.pointerAction = '';
  ctx.props.current.onPointerAction?.(null);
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
  if (mode === 'route' && hoverHandSwitch(ctx, camera, event)) return;
  if (mode === 'select' && hoverObject(ctx, camera, event))
    return showAction(ctx, objectAction(ctx, p, camera), event);
  if (mode !== 'select') {
    const action = targetAction(ctx, p, scale);
    ctx.app.canvas.style.cursor = action ? 'pointer' : 'crosshair';
    showAction(ctx, action, event);
  } else if (pickSelection(state, p, scale))
    ctx.app.canvas.style.cursor = 'pointer';
}

export function targetAction(
  ctx: WorldContext,
  p: Point,
  scale: number,
): PointerAction | null {
  const { state, previewPick } = ctx.props.current;
  const pick = mapPickAt(state, p, scale);
  return pick ? (previewPick?.(pick) ?? null) : null;
}

const SERVICE: Record<string, PointerAction> = {
  sand: { kind: 'sand', title: 'Besanden' },
  waterCrane: { kind: 'water', title: 'Wasser nehmen' },
  coaling: { kind: 'coal', title: 'Bekohlen' },
};

function objectAction(ctx: WorldContext, p: Point, camera: Camera) {
  return (
    hoveredCouplerAction(ctx, p, camera.view) ??
    serviceAction(ctx, p, camera.view.scale)
  );
}

function serviceAction(ctx: WorldContext, p: Point, scale: number) {
  const { state, selection } = ctx.props.current;
  if (
    selection?.kind !== 'vehicle' ||
    state.vehicles[selection.id]?.kind !== 'locomotive'
  )
    return null;
  const pick = mapPickAt(state, p, scale);
  return pick
    ? (outdoorAction(state.network, pick) ?? SERVICE[pick.kind] ?? null)
    : null;
}

function showAction(
  ctx: WorldContext,
  action: PointerAction | null,
  event: PointerEvent,
) {
  ctx.element.dataset.pointerAction = action?.kind ?? '';
  if (!action) return ctx.props.current.onPointerAction?.(null);
  const rect = ctx.element.getBoundingClientRect();
  ctx.props.current.onPointerAction?.({
    ...action,
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  });
}

function hoverObject(ctx: WorldContext, camera: Camera, event: PointerEvent) {
  const { network } = ctx;
  const p = eventToWorld(camera.view, ctx.element, event);
  return (
    (hasPointLoader(network) && hoverQuarry(ctx, camera, event)) ||
    hoverCoupler(ctx, camera, event) ||
    hoverHandSwitch(ctx, camera, event) ||
    outdoorPointer(ctx, p, camera.view.scale, false) ||
    sandPointer(ctx, p, camera.view.scale, false) ||
    (hasWaterCrane(network) && hoverWaterCrane(ctx, camera, event)) ||
    (hasCoaling(network) && hoverCoaling(ctx, camera, event))
  );
}
