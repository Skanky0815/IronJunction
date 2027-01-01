import { symmetricBranch } from '../simulation/trackwork';
import { lanternBase } from './track-projection';
import { eventToWorld } from './camera-transform';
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
      const ground = lanternBase(state.network, sw);
      return containsHandSwitch(
        { x: p.x - ground.x, y: p.y - ground.y },
        anchors,
        scale,
      );
    }) ?? null
  );
}
export function clickHandSwitch(ctx: WorldContext, p: Point, scale: number) {
  const sw = hitHandSwitch(ctx, p, scale);
  if (!sw) return false;
  ctx.props.current.onCommand({ type: 'switch', switchId: sw.id });
  return true;
}
export function hoverHandSwitch(
  ctx: WorldContext,
  camera: Camera,
  event: PointerEvent,
) {
  const { scale } = camera.view;
  const sw = hitHandSwitch(
    ctx,
    eventToWorld(camera.view, ctx.element, event),
    scale,
  );
  if (!sw) return false;
  const reason = switchLockReason(ctx.props.current.state, sw.id);
  const n = ctx.props.current.state.network;
  const branch = symmetricBranch(n, sw);
  const label = branch
    ? `${sw.id} · Y-Weiche ${branch === 'left' ? 'links' : 'rechts'} · ${n.edges[sw.active].name}`
    : sw.id;
  ctx.app.canvas.title = `${label} · ${reason ?? 'Handhebel umlegen'}`;
  ctx.app.canvas.style.cursor = reason ? 'not-allowed' : 'pointer';
  return true;
}
