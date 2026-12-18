import { eventToWorld } from './camera-transform';
import { groundLevel } from '../simulation/track-height';
import { heightOffset } from './modular/assembly';
import type { GameState, Point } from '../shared/types';
import { waterCraneSites } from '../simulation/water-cranes';
import { craneFrame } from './water-crane-state';
import { CRANE_HEIGHT, CRANE_REACH } from './water-crane-model';
import type { WorldContext } from './world-view-types';
import type { Camera } from './world-view-camera';
function segmentDistance(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const t = Math.max(
    0,
    Math.min(
      1,
      ((p.x - a.x) * dx + (p.y - a.y) * dy) /
        Math.max(1e-12, dx * dx + dy * dy),
    ),
  );
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}
export function craneHit(s: GameState, p: Point, scale: number) {
  return (
    waterCraneSites(s.network).find((site) => {
      const offset = heightOffset(groundLevel(s.network, site.ground));
      const base = { x: site.ground.x + offset.x, y: site.ground.y + offset.y };
      const reach = site.reach ?? CRANE_REACH;
      const radius = Math.max(0.55, 7 / scale),
        frame = craneFrame(s, site);
      const lift = heightOffset(CRANE_HEIGHT),
        top = { x: base.x + lift.x, y: base.y + lift.y };
      const tip = {
        x: top.x + Math.cos(frame.angle) * reach,
        y: top.y + Math.sin(frame.angle) * reach,
      };
      return (
        segmentDistance(p, base, top) < radius ||
        segmentDistance(p, top, tip) < radius
      );
    }) ?? null
  );
}
export function clickWaterCrane(ctx: WorldContext, p: Point, scale: number) {
  const { state, selection, onCommand } = ctx.props.current;
  if (
    selection?.kind !== 'vehicle' ||
    state.vehicles[selection.id]?.kind !== 'locomotive'
  )
    return false;
  const site = craneHit(state, p, scale);
  if (!site) return false;
  onCommand({
    type: 'driveToWaterCrane',
    vehicleId: selection.id,
    craneId: site.id,
  });
  return true;
}
export function hoverWaterCrane(
  ctx: WorldContext,
  camera: Camera,
  event: PointerEvent,
) {
  const props = ctx.props.current,
    selection = props.selection;
  if (
    selection?.kind !== 'vehicle' ||
    props.state.vehicles[selection.id]?.kind !== 'locomotive'
  ) {
    return false;
  }
  const { scale } = camera.view;
  const p = eventToWorld(camera.view, ctx.element, event);
  const hit = craneHit(props.state, p, scale);
  ctx.app.canvas.title = hit
    ? 'Wasserkran · Lok passend zum Wasserfassen aufstellen'
    : '';
  if (hit) ctx.app.canvas.style.cursor = 'pointer';
  return !!hit;
}
