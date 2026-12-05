import { smlWheelPhase } from '../rendering/sml-wheel-phase';
import { objectPreview } from './asset-lab-preview-model';
import type { PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';

export function smlPreviewSpec(): PreviewSpec {
  return {
    kind: 'vehicle',
    title: 'Sml: Radlauf',
    duration: 8,
    states: [
      { value: 'rolling', label: 'Räder vorwärts drehen · Standprüfung' },
      {
        value: 'reverseRolling',
        label: 'Räder rückwärts drehen · Standprüfung',
      },
    ],
  };
}

export function smlPreviewPhase(asset: LabAsset, state: LabState) {
  const preview = objectPreview(state, asset);
  return smlWheelPhase(
    0,
    (preview.elapsed ?? 0) * 0.65,
    preview.value === 'reverseRolling' ? -1 : 1,
  );
}
