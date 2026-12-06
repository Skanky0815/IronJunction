import type { WorldContext } from '../rendering/world-view-types';
import type { Camera } from '../rendering/world-view-camera';
import { attachPromotionExport } from './promotion-export';
import { frameLandingScene, mountLandingCapture } from './landing-capture';
import { promotionMode } from './promotion-mode';

export function mountPromotion(ctx: WorldContext, camera: Camera) {
  if (mountLandingCapture(ctx, camera) || !promotionMode()) return;
  frameLandingScene(ctx, camera, 'titel');
  attachPromotionExport(ctx);
}
