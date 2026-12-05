export const promotionMode = () =>
  import.meta.env.DEV &&
  new URLSearchParams(location.search).get('banner') === '1';
export function preparePromotion() {
  if (promotionMode()) document.body.classList.add('promotion');
}
