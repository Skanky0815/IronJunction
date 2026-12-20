import { stillFish, type FishMotion } from '../rendering/fischwagen-model';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';

export const fishPreviewSpec: PreviewSpec = {
  kind: 'vehicle',
  title: 'Fischwagen · Ladeklappen, Bremserhaustüren und Räder',
  duration: 2,
  states: [
    { value: 'hatchOpen', label: 'Ladeklappe öffnen' },
    { value: 'hatchClosed', label: 'Ladeklappe schließen' },
    { value: 'doorOpen', label: 'Bremserhaustüren öffnen' },
    { value: 'doorClosed', label: 'Bremserhaustüren schließen' },
    { value: 'rolling', label: 'Räder vorwärts' },
    { value: 'reverseRolling', label: 'Räder rückwärts' },
  ],
};

export function fishMotion(
  a: LabAsset,
  state: LabState,
  openSide: number,
): FishMotion {
  const { value, elapsed } = objectPreview(state, a);
  if (elapsed === null) return { ...stillFish, hatch: Number(openSide !== 0) };
  const t = Math.max(0, Math.min(1, elapsed / 2));
  const f = t * t * (3 - 2 * t);
  switch (value) {
    case 'hatchOpen':
      return { ...stillFish, hatch: f };
    case 'hatchClosed':
      return { ...stillFish, hatch: 1 - f };
    case 'doorOpen':
      return { ...stillFish, cabDoor: f };
    case 'doorClosed':
      return { ...stillFish, cabDoor: 1 - f };
    case 'rolling':
      return { ...stillFish, wheel: -elapsed * 1.3 };
    case 'reverseRolling':
      return { ...stillFish, wheel: elapsed * 1.3 };
    default:
      return stillFish;
  }
}
