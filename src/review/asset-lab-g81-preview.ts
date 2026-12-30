import { G82, G9, G71 } from '../shared/g9-geometry';
import { G81 } from '../rendering/g81-spec';
import type { G81Motion } from '../rendering/g81-motion';
import type { LabAsset, LabState } from './asset-lab-state';
import { objectPreview } from './asset-lab-preview-model';
import type { PreviewSpec } from './asset-lab-preview-model';
export function g81PreviewSpec(variant = 'model'): PreviewSpec {
  return {
    kind: 'vehicle',
    title:
      variant === 'tender' ? 'Tender: Radsätze' : 'Fahrwerk und Sanddeckel',
    duration: 8,
    states: [
      { value: 'halt', label: 'Stillstand · Deckel geschlossen' },
      { value: 'rolling', label: 'Fahrwerk vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Fahrwerk rückwärts · 6 km/h' },
      ...(!['chassis', 'tender'].includes(variant)
        ? [
            { value: 'half' as const, label: 'Sanddeckel öffnen' },
            { value: 'straight' as const, label: 'Sanddeckel schließen' },
          ]
        : []),
    ],
  };
}
export function g81PreviewMotion(asset: LabAsset, state: LabState): G81Motion {
  const p = objectPreview(state, asset),
    time = Math.floor((p.elapsed ?? 0) * 24) / 24;
  const t = Math.max(0, Math.min(1, time / 2.5)),
    eased = t * t * (3 - 2 * t);
  return {
    rotation: ['rolling', 'reverseRolling'].includes(p.value)
      ? ((p.value === 'rolling' ? -1 : 1) * time * (6 / 3.6)) /
        (/^(g8[23]-|loco:g8[23]$)/.test(asset.kind)
          ? G82.radius
          : /^(g7[123]-|loco:g7[123]$)/.test(asset.kind)
            ? G71.radius
            : asset.kind.startsWith('g9-') || asset.kind === 'loco:g9'
              ? G9.radius
              : G81.radius)
      : 0,
    sand: p.value === 'half' ? eased : p.value === 'straight' ? 1 - eased : 0,
  };
}
