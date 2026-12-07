import type { LabPreviewState } from './asset-lab-state';

export const CROSSING_DURATION = 12;
export function crossingLabMotion(preview: LabPreviewState) {
  const closing = preview.value === 'closing';
  const moving = closing || preview.value === 'opening';
  const time = Math.max(0, Math.min(CROSSING_DURATION, preview.elapsed ?? 0));
  const progress = time / CROSSING_DURATION;
  const eased = progress * progress * (3 - 2 * progress);
  return {
    open: moving
      ? closing
        ? 1 - eased
        : eased
      : Number(preview.value === 'proceed'),
    attendant: {
      visible:
        preview.value === 'occupied' || (moving && time < CROSSING_DURATION),
      working: moving && time < CROSSING_DURATION,
      crank: moving ? (closing ? -1 : 1) * progress * Math.PI * 12 : 0,
    },
  };
}
