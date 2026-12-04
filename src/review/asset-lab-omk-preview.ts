import { omkDoorOpen, omkIsFrame } from '../rendering/omk-geometry';
import { definition } from './asset-lab-catalogue';
import type { PreviewSpec } from './asset-lab-preview-model';
import { objectPreview } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';

export const omkPreviewSpec = (variant: string): PreviewSpec => ({
  kind: 'vehicle',
  title: 'Omk: Radlauf und Flügeltüren',
  duration: 8,
  states: [
    { value: 'rolling', label: 'Räder drehen · Standprüfung' },
    ...(omkIsFrame(variant)
      ? []
      : [
          { value: 'doorOpen' as const, label: 'Seitentüren öffnen' },
          { value: 'doorClosed' as const, label: 'Seitentüren schließen' },
        ]),
  ],
});
export function omkPreviewMotion(asset: LabAsset, state: LabState) {
  const preview = objectPreview(state, asset),
    variant = definition(asset.kind).object!.variant;
  const progress = Math.min(1, (preview.elapsed ?? 3) / 3),
    eased = progress * progress * (3 - 2 * progress);
  return {
    door:
      preview.value === 'doorOpen'
        ? eased
        : preview.value === 'doorClosed'
          ? 1 - eased
          : Number(omkDoorOpen(variant)),
    wheelAngle:
      preview.value === 'rolling' ? -((preview.elapsed ?? 0) * 0.65) / 0.5 : 0,
  };
}
