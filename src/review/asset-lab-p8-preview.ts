import { P8 } from '../rendering/p8-spec';
import type { P8Motion } from '../rendering/p8-motion';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';

export function p8PreviewSpec(variant = 'model'): PreviewSpec {
  return {
    kind: 'vehicle',
    title: 'P8: Fahrwerk und Deckel',
    duration: 8,
    states: [
      { value: 'halt', label: 'Stillstand · Deckel geschlossen' },
      { value: 'routeA', label: 'Drehgestelle · Kurve links' },
      { value: 'routeB', label: 'Drehgestelle · Kurve rechts' },
      { value: 'rolling', label: 'Fahrwerk vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Fahrwerk rückwärts · 6 km/h' },
      ...(!['chassis', 'tender'].includes(variant)
        ? [
            { value: 'half' as const, label: 'Sanddeckel öffnen' },
            { value: 'straight' as const, label: 'Sanddeckel schließen' },
          ]
        : []),
      ...(!['chassis', 'engine'].includes(variant)
        ? [
            { value: 'doorOpen' as const, label: 'Wasserdeckel öffnen' },
            { value: 'doorClosed' as const, label: 'Wasserdeckel schließen' },
          ]
        : []),
    ],
  };
}

export function p8PreviewMotion(asset: LabAsset, state: LabState): P8Motion {
  const p = objectPreview(state, asset),
    time = Math.floor((p.elapsed ?? 0) * 24) / 24;
  const t = Math.max(0, Math.min(1, time / 2.5)),
    eased = t * t * (3 - 2 * t);
  return {
    leadingYaw:
      p.value === 'routeA' ? 0.14 : p.value === 'routeB' ? -0.14 : undefined,
    tenderRearYaw: p.value === 'routeA' ? -0.1 : p.value === 'routeB' ? 0.1 : 0,
    tenderFrontYaw:
      p.value === 'routeA' ? 0.1 : p.value === 'routeB' ? -0.1 : 0,
    rotation: ['rolling', 'reverseRolling'].includes(p.value)
      ? ((p.value === 'rolling' ? -1 : 1) * time * (6 / 3.6)) / P8.radius
      : 0,
    sand: p.value === 'half' ? eased : p.value === 'straight' ? 1 - eased : 0,
    water:
      p.value === 'doorOpen' ? eased : p.value === 'doorClosed' ? 1 - eased : 0,
  };
}
