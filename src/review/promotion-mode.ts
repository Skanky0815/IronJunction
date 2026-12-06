import { landingCaptureScene } from './landing-capture-mode';

export const promotionMode = () =>
  import.meta.env.DEV &&
  new URLSearchParams(location.search).get('banner') === '1';
export function preparePromotion() {
  if (promotionMode() || landingCaptureScene())
    document.body.classList.add('promotion');
}
