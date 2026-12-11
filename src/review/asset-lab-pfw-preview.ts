import { definition } from './asset-lab-catalogue';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { PfwMotion } from '../rendering/pfw-spec';
export const pfwPreviewSpec = (): PreviewSpec => ({
  kind: 'vehicle',
  title: 'Gnfwl · Türen und Pferdeluken',
  duration: 4,
  states: [
    { value: 'doorOpen', label: 'Türen öffnen' },
    { value: 'doorClosed', label: 'Türen schließen' },
    { value: 'hatchOpen', label: 'Pferdeluken öffnen' },
    { value: 'hatchClosed', label: 'Pferdeluken schließen' },
  ],
});
function base(variant: string): PfwMotion {
  return {
    door: variant === 'open' ? 1 : 0,
    hatch: variant === 'closed' ? 0 : 1,
  };
}
export function pfwMotion(a: LabAsset, state: LabState): PfwMotion {
  const p = objectPreview(state, a),
    t = Math.min(1, (p.elapsed ?? 0) / 2),
    ease = t * t * (3 - 2 * t),
    start = base(definition(a.kind).object!.variant);
  if (p.elapsed === null) return start;
  if (p.value === 'doorOpen') return { ...start, door: ease };
  if (p.value === 'doorClosed') return { ...start, door: 1 - ease };
  if (p.value === 'hatchOpen') return { ...start, hatch: ease };
  if (p.value === 'hatchClosed') return { ...start, hatch: 1 - ease };
  return start;
}
