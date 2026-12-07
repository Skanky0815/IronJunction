import { eventToWorld } from './camera-transform';
import type { Network, Point } from '../shared/types';
import { coalCraneSites } from '../simulation/coal-sites';
import type { WorldContext } from './world-view-types';
import type { Camera } from './world-view-camera';

function hitCoaling(ctx: WorldContext, p: Point) {
  return coalingHit(ctx.network, p);
}

export function coalingHit(network: Network, p: Point) {
  const site = coalCraneSites(network)[0];
  const dx = p.x - site.ground.x,
    dy = p.y - site.ground.y;
  const x = dx * Math.cos(site.restAngle) + dy * Math.sin(site.restAngle);
  const y = -dx * Math.sin(site.restAngle) + dy * Math.cos(site.restAngle);
  return x >= -9 && x <= 3.2 && y >= -7.5 && y <= 3.5 ? site : null;
}

export function clickCoaling(ctx: WorldContext, p: Point) {
  const site = hitCoaling(ctx, p);
  if (!site) return false;
  const { selection, state, onCommand, onSelect } = ctx.props.current;
  if (
    selection?.kind === 'vehicle' &&
    state.vehicles[selection.id]?.kind === 'locomotive'
  )
    onCommand({
      type: 'driveToCoalCrane',
      vehicleId: selection.id,
      craneId: site.id,
    });
  else onSelect({ kind: 'industry', id: 'bw' });
  return true;
}

export function hoverCoaling(
  ctx: WorldContext,
  camera: Camera,
  event: PointerEvent,
) {
  const hit = hitCoaling(ctx, eventToWorld(camera.view, ctx.element, event));
  if (!hit) return false;
  ctx.app.canvas.title =
    'Bekohlung · Vorrat ansehen oder ausgewählte Lok am Kran aufstellen';
  ctx.app.canvas.style.cursor = 'pointer';
  return true;
}
