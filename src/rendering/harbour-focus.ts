import { quayWorld } from '../levels/quay';
import { COAL_PIVOTS } from '../levels/westhafen/stock-displays';
import { turnView } from './world-view-rotation';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

export function focusHarbour(ctx: WorldContext, camera: Camera, level: string) {
  const quay = ctx.network.quay;
  const dock = level.startsWith('betrieb-kaikran');
  if (!quay || (!dock && level !== 'betrieb-k2' && level !== 'betrieb-k3'))
    return false;
  const p = ctx.network.nodes.k2e.point;
  const center = dock
    ? quayWorld(quay, { x: quay.cranes[0] + 5, y: -10 })
    : { x: p.x + COAL_PIVOTS[1], y: p.y - 10 };
  camera.focus(
    center,
    Math.min(
      ctx.element.clientHeight / (dock ? 36 : 32),
      ctx.element.clientWidth / (dock ? 44 : 38),
    ),
  );
  turnView(ctx, camera, dock ? 0.35 - quay.angle : 0.78, center, 0.5);
  ctx.element.dataset.testLevel = level;
  return true;
}
