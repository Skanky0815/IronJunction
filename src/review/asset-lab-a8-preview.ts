import type { A8Motion } from '../rendering/a8-hatches';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';

const duration = 2;
export function a8PreviewSpec(kind: string): PreviewSpec {
  const doors: PreviewSpec['states'] = [
    { value: 'doorOpen', label: 'Schiebetüren öffnen' },
    { value: 'doorClosed', label: 'Schiebetüren schließen' },
  ];
  return {
    kind: 'vehicle',
    title: 'A8 · Schiebetüren und Futterklappen',
    duration,
    states: [
      ...(kind.endsWith(':open') ? doors.reverse() : doors),
      { value: 'hatchOpen', label: 'Futterklappen öffnen' },
      { value: 'hatchClosed', label: 'Futterklappen schließen' },
    ],
  };
}

export function a8Motion(a: LabAsset, state: LabState): A8Motion {
  const { value, elapsed } = objectPreview(state, a);
  if (elapsed === null)
    return { door: Number(a.kind.endsWith(':open')), hatch: 0 };
  const t = Math.min(1, Math.max(0, elapsed / duration));
  const f = t * t * (3 - 2 * t);
  if (value === 'hatchOpen' || value === 'hatchClosed')
    return { door: 0, hatch: value === 'hatchOpen' ? f : 1 - f };
  return { door: value === 'doorClosed' ? 1 - f : f, hatch: 0 };
}
