import { liftPoint } from './track-projection';
import { eventToWorld } from './camera-transform';
import type { Network, Point } from '../shared/types';
import { coalCraneSites } from '../simulation/coal-sites';
import type { WorldContext } from './world-view-types';
import type { Camera } from './world-view-camera';

function hitCoaling(ctx: WorldContext, p: Point) {
  return coalingHit(ctx.network, p);
}

export function coalingHit(network: Network, p: Point) {
  return (
    coalCraneSites(network).find((site) => {
      const base = liftPoint(site.ground, site.z);
      const dx = p.x - base.x,
        dy = p.y - base.y;
      const x = dx * Math.cos(site.restAngle) + dy * Math.sin(site.restAngle);
      const y = -dx * Math.sin(site.restAngle) + dy * Math.cos(site.restAngle);
      const offset = site.bunkerOffset;
      return x >= -9 + offset.x && x <= 3.2 && y >= -7.5 + offset.y && y <= 3.5;
    }) ?? null
  );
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
  else onSelect({ kind: 'industry', id: site.store });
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
    (hit.label ?? 'Bekohlung') +
    ' · Vorrat ansehen oder ausgewählte Lok am Kran aufstellen';
  ctx.app.canvas.style.cursor = 'pointer';
  return true;
}
