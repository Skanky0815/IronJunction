import type { Point } from '../shared/types';
import type { WorldContext } from './world-view-types';
import type { Camera } from './world-view-camera';
import { switchLockReason } from '../simulation/signalling';
import { switchLanternPlacement } from './switch-lantern-placement';
import { switchLanternVisualAngle } from './switch-lantern-scene';
import { handSwitchHandles, containsHandSwitch } from './hand-switch-hit';

export function hitHandSwitch(ctx: WorldContext, p: Point, scale: number) {
  const { state, mode } = ctx.props.current;
  if (mode !== 'select') return null;
  return (
    state.network.switches.find((sw) => {
      if (!sw.hand) return false;
      const placement = switchLanternPlacement(state.network, sw);
      const angle =
        switchLanternVisualAngle(ctx, sw.id) ??
        (placement.branch ? (placement.side * Math.PI) / 2 : 0);
      const anchors = handSwitchHandles(
        placement.side,
        angle,
        placement.yaw,
        placement.handSide,
      );
      return containsHandSwitch(
        { x: p.x - placement.ground.x, y: p.y - placement.ground.y },
        anchors,
        scale,
      );
    }) ?? null
  );
}
export function clickHandSwitch(ctx: WorldContext, p: Point, scale: number) {
  const sw = hitHandSwitch(ctx, p, scale);
  if (!sw) return false;
  ctx.props.current.onSelect({ kind: 'switch', id: sw.id });
  ctx.props.current.onCommand({ type: 'switch', switchId: sw.id });
  return true;
}
export function hoverHandSwitch(
  ctx: WorldContext,
  camera: Camera,
  event: PointerEvent,
) {
  const { scale, tx, ty } = camera.view,
    rect = ctx.element.getBoundingClientRect();
  const sw = hitHandSwitch(
    ctx,
    {
      x: (event.clientX - rect.left - tx) / scale,
      y: (event.clientY - rect.top - ty) / scale,
    },
    scale,
  );
  if (!sw) return;
  const reason = switchLockReason(ctx.props.current.state, sw.id);
  ctx.app.canvas.title = reason
    ? `${sw.id} · ${reason}`
    : `${sw.id} · Handhebel umlegen`;
  ctx.app.canvas.style.cursor = reason ? 'not-allowed' : 'pointer';
}
