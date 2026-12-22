import { definition } from './asset-lab-catalogue';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { FlatWagonMotion } from '../rendering/flat-wagon-motion';
export function flatWagonPreviewSpec(kind: string): PreviewSpec {
  const variant = definition(kind).object!.variant;
  const bavarian = variant.startsWith('bay31');
  const saxon = variant.startsWith('sax15');
  const cab =
    variant.startsWith('bay351') ||
    variant.startsWith('bay356') ||
    saxon ||
    variant.startsWith('iid5-cab:');
  return {
    kind: 'vehicle',
    title:
      previewTitle(variant) +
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

function previewTitle(variant: string) {
  if (variant.startsWith('bay351')) return 'Bayern · Rm Bay 01 · Blatt 351';
  if (variant.startsWith('bay349')) return 'Bayern · R Bay 90 · Blatt 349';
  if (variant.startsWith('bay356')) return 'Bayern · Blatt 356';
  if (variant.startsWith('bay358')) return 'Bayern · Blatt 358 I';
  if (variant.startsWith('bay313')) return 'Bayern · Blatt 313 I';
  if (variant.startsWith('bay310')) return 'Bayern · Blatt 310';
  return variant.startsWith('sax15') ? 'Sachsen · 15 t' : 'Sml';
}
