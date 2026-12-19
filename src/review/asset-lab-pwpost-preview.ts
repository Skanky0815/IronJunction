import { objectPreview } from './asset-lab-preview-model';
import type { PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { PwPostMotion } from '../rendering/pwpost-animation';
export const pwPostPreviewSpec = (post = false): PreviewSpec => ({
  kind: 'vehicle',
  title: post
    ? 'Post · Ladetüren, Bremserhaustür, Pakete und Räder'
    : 'PwPost · Ladetüren, Pakete und Räder',
  duration: 4,
  states: [
    { value: 'doorOpen', label: 'Türen öffnen · beladen' },
    { value: 'doorClosed', label: 'Türen schließen · beladen' },
    { value: 'empty', label: 'Türen öffnen · leer' },
    { value: 'off', label: 'Türen schließen · leer' },
    { value: 'rolling', label: 'Räder vorwärts' },
    { value: 'reverseRolling', label: 'Räder rückwärts' },
  ],
});
export function pwPostPreviewMotion(
  asset: LabAsset,
  state: LabState,
): PwPostMotion {
  const p = objectPreview(state, asset),
    t = Math.min(1, (p.elapsed ?? 0) / 4);
  const rolling = p.value === 'rolling' || p.value === 'reverseRolling';
  const ease = t * t * (3 - 2 * t);
  return {
    door:
      rolling || p.elapsed === null
        ? 0
        : ['off', 'doorClosed'].includes(p.value)
          ? 1 - ease
          : ease,
    loaded: ['doorOpen', 'doorClosed'].includes(p.value),
    wheelAngle: rolling
      ? (p.elapsed ?? 0) * (p.value === 'rolling' ? -4 : 4)
      : 0,
  };
}
