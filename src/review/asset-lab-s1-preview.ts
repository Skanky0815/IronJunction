import { S1 } from '../shared/s1-geometry';
import type { S1Motion } from '../rendering/s1-model';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';

export function s1PreviewSpec(variant = 'model'): PreviewSpec {
  const states = drivingStates();
  addActions(states, variant);
  return {
    kind: 'vehicle',
    title: 'S 1 · Fahrwerk und Wartung',
    duration: 11,
    states,
  };
}

function drivingStates(): PreviewSpec['states'] {
  return [
    { value: 'halt', label: 'Stillstand' },
    { value: 'rolling', label: 'Fahrwerk vorwärts · 6 km/h' },
    { value: 'reverseRolling', label: 'Fahrwerk rückwärts · 6 km/h' },
  ];
}

function addActions(states: PreviewSpec['states'], variant: string) {
  if (variant !== 'chassis' && variant !== 'tender')
    states.push(
      { value: 'half', label: 'Sanddeckel öffnen' },
      { value: 'straight', label: 'Sanddeckel schließen' },
      { value: 'opening', label: 'Rauchkammertür öffnen' },
      { value: 'closing', label: 'Rauchkammertür schließen' },
      { value: 'proceed', label: 'Rauchkammer reinigen' },
    );
  if (variant !== 'chassis' && variant !== 'engine')
    states.push(
      { value: 'doorOpen', label: 'Wasserdeckel öffnen' },
      { value: 'doorClosed', label: 'Wasserdeckel schließen' },
      { value: 'on', label: 'Tendertüren öffnen' },
      { value: 'off', label: 'Tendertüren schließen' },
    );
  if (variant !== 'chassis')
    states.push(
      { value: 'full', label: 'Alle öffnen' },
      { value: 'empty', label: 'Alle schließen' },
    );
}

export function s1PreviewMotion(asset: LabAsset, state: LabState): S1Motion {
  const p = objectPreview(state, asset);
  const time = Math.floor((p.elapsed ?? 0) * 24) / 24;
  const t = Math.min(1, time / 2.5);
  const eased = t * t * (3 - 2 * t);
  const amount = (open: string, close: string) => {
    if (p.value === open || p.value === 'full') return eased;
    if (p.value === close || p.value === 'empty') return 1 - eased;
    return 0;
  };
  const direction =
    p.value === 'rolling' ? -1 : p.value === 'reverseRolling' ? 1 : 0;
  return {
    rotation: (direction * time * (6 / 3.6)) / S1.radius,
    sand: amount('half', 'straight'),
    water: amount('doorOpen', 'doorClosed'),
    door: amount('opening', 'closing'),
    tenderDoors: amount('on', 'off'),
    timing:
      p.value === 'proceed' && time > 0 && time < 11
        ? { elapsed: time, remaining: 11 - time }
        : undefined,
  };
}
