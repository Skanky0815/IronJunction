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
    Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)),
  );
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}
function craneHit(s: GameState, p: Point, scale: number) {
  const site = waterCraneSites(s.network).find((site) => site.id === 'depot')!;
  const radius = Math.max(0.55, 7 / scale),
    frame = craneFrame(s, site);
  const top = { x: site.ground.x, y: site.ground.y - CRANE_HEIGHT * 0.55 };
  const tip = {
    x: top.x + Math.cos(frame.angle) * CRANE_REACH,
    y: top.y + Math.sin(frame.angle) * CRANE_REACH,
  };
  const hit =
    segmentDistance(p, site.ground, top) < radius ||
    segmentDistance(p, top, tip) < radius;
  return hit ? site : null;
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
    ctx.app.canvas.title = '';
    ctx.app.canvas.style.cursor = '';
    return;
  }
  const { scale, tx, ty } = camera.view,
    rect = ctx.element.getBoundingClientRect();
  const p = {
    x: (event.clientX - rect.left - tx) / scale,
    y: (event.clientY - rect.top - ty) / scale,
  };
  const hit = craneHit(props.state, p, scale);
  ctx.app.canvas.title = hit
    ? 'Wasserkran · Lok passend zum Wasserfassen aufstellen'
    : '';
  ctx.app.canvas.style.cursor = hit ? 'pointer' : '';
}
