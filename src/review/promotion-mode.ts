import { landingCaptureScene } from './landing-capture-mode';

export const promotionMode = () =>
  import.meta.env.DEV &&
  new URLSearchParams(location.search).get('banner') === '1';

export const promotionCapture = () =>
  promotionMode() || landingCaptureScene() !== null;

export function preparePromotion() {
  if (promotionCapture()) document.body.classList.add('promotion');
}
