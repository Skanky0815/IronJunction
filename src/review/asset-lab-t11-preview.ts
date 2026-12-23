import { t11Profile } from '../shared/cab-profile';
import { cabPreviewSpec } from './asset-lab-cab';
import { cityLayouts } from '../rendering/t11-layout';
import { cityAsset } from './city-comparison';
import type { T11Motion } from '../rendering/t11-motion';
import type { LabAsset, LabState } from './asset-lab-state';
import { objectPreview } from './asset-lab-preview-model';
import type { PreviewSpec } from './asset-lab-preview-model';

export function t11PreviewSpec(variant = 'model'): PreviewSpec {
  if (variant === 'cab') return cabPreviewSpec(t11Profile);
  return {
    kind: 'vehicle',
    title: 'Fahrwerk und Klappen',
    duration: 8,
    states: [
      { value: 'halt', label: 'Stillstand · Klappen geschlossen' },
      { value: 'rolling', label: 'Fahrwerk vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Fahrwerk rückwärts · 6 km/h' },
      ...(!['chassis'].includes(variant) ? hatchStates() : []),
    ],
  };
}
function hatchStates(): PreviewSpec['states'] {
  return [
    { value: 'on', label: 'Wasserklappen zum Kessel öffnen' },
    { value: 'off', label: 'Wasserklappen schließen' },
    { value: 'doorOpen', label: 'Kohlenkastendeckel öffnen' },
    { value: 'doorClosed', label: 'Kohlenkastendeckel schließen' },
    { value: 'half', label: 'Sandbehälterdeckel öffnen' },
    { value: 'straight', label: 'Sandbehälterdeckel schließen' },
    { value: 'full', label: 'Alle Klappen öffnen' },
    { value: 'empty', label: 'Alle Klappen schließen' },
  ];
}
export function t11PreviewMotion(asset: LabAsset, state: LabState): T11Motion {
  const p = objectPreview(state, asset),
    time = Math.floor((p.elapsed ?? 0) * 24) / 24;
  const t = Math.max(0, Math.min(1, time / 2.5)),
    eased = t * t * (3 - 2 * t);
  const value = ['off', 'doorClosed', 'straight', 'empty'].includes(p.value)
    ? 1 - eased
    : eased;
  const rotating = ['rolling', 'reverseRolling'].includes(p.value);
  return {
    rotation: rotating
      ? ((p.value === 'rolling' ? -1 : 1) * time * (6 / 3.6)) /
        cityLayouts[cityAsset(asset.kind)].radius
      : 0,
    water: ['on', 'off', 'full', 'empty'].includes(p.value) ? value : 0,
    coal: ['doorOpen', 'doorClosed', 'full', 'empty'].includes(p.value)
      ? value
      : 0,
    sand: ['half', 'straight', 'full', 'empty'].includes(p.value) ? value : 0,
  };
}
