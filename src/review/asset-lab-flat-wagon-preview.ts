import { definition } from './asset-lab-catalogue';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { FlatWagonMotion } from '../rendering/flat-wagon-motion';
export function flatWagonPreviewSpec(kind: string): PreviewSpec {
  const variant = definition(kind).object!.variant;
  const bavarian = variant.startsWith('bay310');
  const saxon = variant.startsWith('sax15');
  const cab = saxon || variant.startsWith('iid5-cab:');
  return {
    kind: 'vehicle',
    title:
      (bavarian ? 'Bayern · Blatt 310' : saxon ? 'Sachsen · 15 t' : 'Sml') +
      ' · Radlauf' +
      (bavarian ? ' und Ladetüren' : cab ? ' und Bremserhaustür' : ''),
    duration: 8,
    states: [
      { value: 'rolling', label: 'Räder vorwärts' },
      { value: 'reverseRolling', label: 'Räder rückwärts' },
      ...(cab || bavarian
        ? [
            { value: 'doorOpen' as const, label: 'Seitentüren öffnen' },
            { value: 'doorClosed' as const, label: 'Seitentüren schließen' },
          ]
        : []),
    ],
  };
}
export function flatWagonPreviewMotion(
  a: LabAsset,
  state: LabState,
): FlatWagonMotion {
  const p = objectPreview(state, a),
    elapsed = p.elapsed ?? 0;
  const t = Math.min(1, elapsed / 2),
    ease = t * t * (3 - 2 * t);
  return {
    wheel: ['rolling', 'reverseRolling'].includes(p.value)
      ? elapsed * (p.value === 'rolling' ? -1.3 : 1.3)
      : 0,
    door:
      p.value === 'doorOpen' ? ease : p.value === 'doorClosed' ? 1 - ease : 0,
  };
}
