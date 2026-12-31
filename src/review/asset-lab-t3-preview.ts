import { cabPreview, cabPreviewSpec } from './asset-lab-cab';
import { t3Profile } from '../shared/cab-profile';
import type { Readings } from '../rendering/t3-cab-instruments';
import { regionalKey, t3Radius } from '../shared/t3-regional';
import type { T3HatchMotion } from '../rendering/t3-hatches';
import type { LabAsset, LabState } from './asset-lab-state';
import { objectPreview } from './asset-lab-preview-model';
import type { PreviewSpec } from './asset-lab-preview-model';
export const t3PreviewSpec = (variant = 'model'): PreviewSpec =>
  variant === 'cab'
    ? cabPreviewSpec(t3Profile)
    : {
        kind: 'vehicle',
        title: 'T3: Fahrwerk und Deckel',
        duration: 8,
        states: [
          { value: 'halt', label: 'Stillstand · Deckel geschlossen' },
          { value: 'rolling', label: 'Fahrwerk vorwärts · 6 km/h' },
          { value: 'reverseRolling', label: 'Fahrwerk rückwärts · 6 km/h' },
          ...(!['chassis', 'wheel', 'wheel-weight'].includes(variant)
            ? hatchStates()
            : []),
        ],
      };
function hatchStates(): PreviewSpec['states'] {
  return [
    { value: 'doorOpen', label: 'Kohleklappen öffnen' },
    { value: 'doorClosed', label: 'Kohleklappen schließen' },
    { value: 'on', label: 'Wasserklappen öffnen' },
    { value: 'off', label: 'Wasserklappen schließen' },
    { value: 'full', label: 'Alle Klappen öffnen' },
    { value: 'empty', label: 'Alle Klappen schließen' },
  ];
}
export function t3PreviewMotion(
  asset: LabAsset,
  state: LabState,
): T3HatchMotion {
  const p = objectPreview(state, asset),
    t = Math.max(0, Math.min(1, (p.elapsed ?? 0) / 2.5));
  const eased = t * t * (3 - 2 * t),
    value = ['doorClosed', 'off', 'empty'].includes(p.value)
      ? 1 - eased
      : eased;
  return {
    sand: ['full', 'empty'].includes(p.value) ? value : 0,
    coal: ['doorOpen', 'doorClosed', 'full', 'empty'].includes(p.value)
      ? value
      : 0,
    water: ['on', 'off', 'full', 'empty'].includes(p.value) ? value : 0,
  };
}

export function t3PreviewRotation(asset: LabAsset, state: LabState) {
  const p = objectPreview(state, asset);
  if (!['rolling', 'reverseRolling'].includes(p.value)) return 0;
  const time = Math.floor((p.elapsed ?? 0) * 24) / 24,
    direction = p.value === 'reverseRolling' ? 1 : -1;
  return (direction * time * (6 / 3.6)) / t3Radius(regionalKey(asset.kind));
}

export function t3CabPreview(asset: LabAsset, state: LabState): Readings {
  return cabPreview(t3Profile, asset, state);
}
