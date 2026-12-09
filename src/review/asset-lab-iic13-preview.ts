import { definition } from './asset-lab-catalogue';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { Iic13Motion } from '../rendering/iic13-spec';
export const iic13PreviewSpec = (): PreviewSpec => ({
  kind: 'vehicle',
  title: 'II c 13 · Schiebetüren',
  duration: 4,
  states: [
    { value: 'doorOpen', label: 'Schiebetüren öffnen' },
    { value: 'doorClosed', label: 'Schiebetüren schließen' },
  ],
});
export function iic13Motion(a: LabAsset, state: LabState): Iic13Motion {
  const p = objectPreview(state, a),
    t = Math.min(1, (p.elapsed ?? 0) / 2),
    ease = t * t * (3 - 2 * t),
    loaded = definition(a.kind).object!.variant === 'loaded';
  if (p.elapsed === null) return { door: loaded ? 1 : 0 };
  if (p.value === 'doorOpen') return { door: ease };
  if (p.value === 'doorClosed') return { door: 1 - ease };
  return { door: loaded ? 1 : 0 };
}
