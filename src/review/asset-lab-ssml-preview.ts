import { definition } from './asset-lab-catalogue';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { SsmlMotion } from '../rendering/ssml-spec';
export function ssmlPreviewSpec(kind: string): PreviewSpec {
  const detail = definition(kind).object?.variant.startsWith('bogie');
  return {
    kind: 'vehicle',
    title: detail
      ? 'SSml · Drehgestell einzeln'
      : 'SSml · Räder, Drehgestelle und Haustüren',
    duration: 8,
    states: [
      { value: 'rolling', label: 'Räder vorwärts' },
      { value: 'reverseRolling', label: 'Räder rückwärts' },
      ...(!detail
        ? [
            { value: 'doorOpen' as const, label: 'Seitentüren öffnen' },
            { value: 'doorClosed' as const, label: 'Seitentüren schließen' },
          ]
        : []),
      { value: 'on', label: 'Drehgestelle ausschwenken' },
      { value: 'off', label: 'Drehgestelle zurückstellen' },
    ],
  };
}
export function ssmlPreviewMotion(a: LabAsset, state: LabState): SsmlMotion {
  const p = objectPreview(state, a),
    elapsed = p.elapsed ?? 0;
  const t = Math.min(1, elapsed / 2),
    ease = t * t * (3 - 2 * t);
  const base =
    definition(a.kind).object?.variant === 'turned' ? Math.PI / 12 : 0;
  const bend =
    p.value === 'on'
      ? (ease * Math.PI) / 12
      : p.value === 'off'
        ? ((1 - ease) * Math.PI) / 12
        : base;
  return {
    wheel: ['rolling', 'reverseRolling'].includes(p.value)
      ? elapsed * (p.value === 'rolling' ? -1.3 : 1.3)
      : 0,
    door:
      p.value === 'doorOpen' ? ease : p.value === 'doorClosed' ? 1 - ease : 0,
    front: bend,
    rear: -bend,
  };
}
