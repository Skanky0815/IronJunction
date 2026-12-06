import { definition } from './asset-lab-catalogue';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
export function ommkPreviewSpec(v: string): PreviewSpec {
  const high = v.startsWith('high');
  return {
    kind: 'vehicle',
    title: high
      ? 'Otmmk: Eisentüren und Holzklappen'
      : 'Ommk: Räder und Flügeltüren',
    duration: 8,
    states: [
      { value: 'rolling', label: 'Räder vorwärts' },
      { value: 'reverseRolling', label: 'Räder rückwärts' },
      {
        value: 'doorOpen',
        label: high ? 'Türen und Holzklappen öffnen' : 'Seitentüren öffnen',
      },
      {
        value: 'doorClosed',
        label: high
          ? 'Türen und Holzklappen schließen'
          : 'Seitentüren schließen',
      },
      ...(high
        ? [
            { value: 'on' as const, label: 'Nur obere Eisentüren öffnen' },
            { value: 'off' as const, label: 'Nur untere Holzklappen öffnen' },
          ]
        : []),
    ],
  };
}
export function ommkPreviewMotion(a: LabAsset, state: LabState) {
  const p = objectPreview(state, a),
    v = definition(a.kind).object!.variant;
  const t = Math.min(1, (p.elapsed ?? 3) / 3),
    eased = t * t * (3 - 2 * t);
  const door =
    p.value === 'doorOpen'
      ? eased
      : p.value === 'doorClosed'
        ? 1 - eased
        : Number(v.endsWith('Open'));
  return {
    door: p.value === 'on' ? eased : p.value === 'off' ? 0 : door,
    lower: p.value === 'off' ? eased : p.value === 'on' ? 0 : door,
    wheelAngle: ['rolling', 'reverseRolling'].includes(p.value)
      ? ((p.value === 'reverseRolling' ? 1 : -1) * (p.elapsed ?? 0) * 0.65) /
        0.5
      : 0,
  };
}
