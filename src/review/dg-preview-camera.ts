import type { WorldContext } from '../rendering/world-view-types';
import type { Camera } from '../rendering/world-view-camera';
import { turnView, commitRotation } from '../rendering/world-view-rotation';

export function focusDgPreview(ctx: WorldContext, camera: Camera) {
  if (!(import.meta.env.DEV || import.meta.env.VITE_ASSET_REVIEW)) return;
  const setup = new URLSearchParams(location.search).get('aufstellung');
  if (!['dg', 'dg-gegenrichtung'].includes(setup ?? '')) return;
  const center = { x: 660, y: 345 };
  turnView(ctx, camera, -Math.PI / 14, center, Math.PI / 4);
  camera.focus(center, Math.min(5, (ctx.element.clientWidth - 80) / 260));
  commitRotation(ctx, camera);
}
