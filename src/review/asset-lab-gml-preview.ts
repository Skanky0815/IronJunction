import { definition } from './asset-lab-catalogue';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { GmlMotion } from '../rendering/gml-spec';
export const gmlPreviewSpec = (kind: string): PreviewSpec => ({
  kind: 'vehicle',
  title: 'Gml · Schiebetüren und Bremserhaustüren',
  duration: 4,
  states: [
    { value: 'doorOpen', label: 'Schiebetüren öffnen' },
    { value: 'doorClosed', label: 'Schiebetüren schließen' },
    ...(kind.includes(':cab:')
      ? [
          { value: 'on' as const, label: 'Bremserhaustüren öffnen' },
          { value: 'off' as const, label: 'Bremserhaustüren schließen' },
        ]
      : []),
  ],
});
export function gmlMotion(a: LabAsset, state: LabState): GmlMotion {
  const p = objectPreview(state, a),
    t = Math.min(1, (p.elapsed ?? 0) / 2),
    ease = t * t * (3 - 2 * t);
  if (p.elapsed === null)
    return {
      door: /:(loaded|boards)$/.test(definition(a.kind).object!.variant)
        ? 1
        : 0,
      cabDoor: 0,
    };
  return {
    door:
      p.value === 'doorOpen'
        ? ease
        : p.value === 'doorClosed'
          ? 1 - ease
          : /:(loaded|boards)$/.test(definition(a.kind).object!.variant)
            ? 1
            : 0,
    cabDoor: p.value === 'on' ? ease : p.value === 'off' ? 1 - ease : 0,
  };
}
