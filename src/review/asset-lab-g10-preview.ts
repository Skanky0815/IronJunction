import { g10IsOpen, g10IsChassis } from '../rendering/g10-model';
import type { G10Variant } from '../rendering/g10-model';
import type { G10Motion } from '../rendering/g10-animation';
import type { PreviewSpec } from './asset-lab-preview-model';
import { objectPreview } from './asset-lab-preview-model';
import { definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';

export const g10PreviewSpec = (variant: string): PreviewSpec => ({
  kind: 'vehicle',
  title: 'G10: Radlauf und Schiebetür',
  duration: 8,
  states: [
    { value: 'rolling', label: 'Räder drehen · Standprüfung' },
    ...(g10IsChassis(variant as G10Variant) ? [] : doorChoices()),
  ],
});
function doorChoices(): PreviewSpec['states'] {
  return [
    { value: 'doorOpen', label: 'Tür öffnen' },
    { value: 'doorLeft', label: 'Nur linke Wagenseite öffnen' },
    { value: 'doorRight', label: 'Nur rechte Wagenseite öffnen' },
    { value: 'doorClosed', label: 'Tür schließen' },
  ];
}
export function g10PreviewMotion(asset: LabAsset, state: LabState): G10Motion {
  const preview = objectPreview(state, asset),
    variant = definition(asset.kind).object!.variant as G10Variant;
  const t = preview.elapsed,
    progress = Math.min(1, (t ?? 3) / 3),
    eased = progress * progress * (3 - 2 * progress);
  return {
    door: ['doorOpen', 'doorLeft', 'doorRight'].includes(preview.value)
      ? eased
      : preview.value === 'doorClosed'
        ? 1 - eased
        : g10IsOpen(variant)
          ? 1
          : 0,
    doorSide:
      preview.value === 'doorLeft' ? -1 : preview.value === 'doorRight' ? 1 : 0,
    wheelAngle: preview.value === 'rolling' ? -((t ?? 0) * 0.65) / 0.5 : 0,
  };
}
