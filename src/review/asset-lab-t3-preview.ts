import { T3 } from '../rendering/t3-spec';
import type { T3HatchMotion } from '../rendering/t3-hatches';
import type { LabAsset, LabState } from './asset-lab-state';
import { objectPreview } from './asset-lab-preview-model';
import type { PreviewSpec } from './asset-lab-preview-model';
export const t3PreviewSpec = (variant = 'model'): PreviewSpec => ({
  kind: 'vehicle',
  title: 'T3: Fahrwerk, Deckel und Rauch',
  duration: 8,
  states: [
    { value: 'halt', label: 'Stillstand · leichtes Qualmen' },
    { value: 'rolling', label: 'Fahrwerk vorwärts · 6 km/h' },
    { value: 'reverseRolling', label: 'Fahrwerk rückwärts · 6 km/h' },
    ...(!['chassis', 'wheel', 'wheel-weight'].includes(variant)
      ? [...smokeStates(), ...hatchStates()]
      : []),
  ],
});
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
    coal: ['doorOpen', 'doorClosed', 'full', 'empty'].includes(p.value)
      ? value
      : 0,
    water: ['on', 'off', 'full', 'empty'].includes(p.value) ? value : 0,
  };
}

export function t3PreviewRotation(asset: LabAsset, state: LabState) {
  const p = objectPreview(state, asset);
  if (!runningState(p.value)) return 0;
  const time = Math.floor((p.elapsed ?? 0) * 24) / 24,
    direction =
      p.value === 'reverseRolling' || p.value === 'heavyReverseRolling'
        ? 1
        : -1;
  return (direction * time * (6 / 3.6)) / T3.radius;
}

function smokeStates(): PreviewSpec['states'] {
  return [
    { value: 'heavyRolling', label: 'Schwere Last vorwärts · schwarzer Rauch' },
    {
      value: 'heavyReverseRolling',
      label: 'Schwere Last rückwärts · schwarzer Rauch',
    },
  ];
}
const runningState = (value: string) =>
  ['rolling', 'reverseRolling', 'heavyRolling', 'heavyReverseRolling'].includes(
    value,
  );
export function t3PreviewSmoke(asset: LabAsset, state: LabState) {
  const p = objectPreview(state, asset),
    reverse = ['reverseRolling', 'heavyReverseRolling'].includes(p.value);
  return {
    time: p.elapsed ?? 0,
    speed: runningState(p.value) ? ((reverse ? -1 : 1) * 6) / 3.6 : 0,
    load: p.value.startsWith('heavy') ? 1 : 0.3,
  };
}
