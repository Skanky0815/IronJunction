import {
  coachPreviewMotion,
  coachPreviewSpec,
} from './asset-lab-coach-preview';
import { closedCcMotion } from '../rendering/cc-motion';
import { objectPreview } from './asset-lab-preview-model';
import type { PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { CcBogieMotion } from '../rendering/cc-drawing';

export function ccPreviewSpec(variant: string): PreviewSpec {
  if (/^sax(C95|BC01):/.test(variant)) return coachPreviewSpec();
  return {
    kind: 'vehicle',
    title: 'Drehgestelle · Kurvenstellung',
    duration: 8,
    states: [
      { value: 'straight', label: 'Gerade · beide parallel' },
      { value: 'routeA', label: 'Linksbogen · beide Drehgestelle' },
      { value: 'routeB', label: 'Rechtsbogen · beide Drehgestelle' },
      { value: 'routeC1', label: 'Bogenanfang · vorn eingeschwenkt' },
      { value: 'rolling', label: 'Kurvenwechsel und Radlauf' },
      { value: 'doorOpen', label: 'Türen öffnen · sichtbare Seite' },
      { value: 'doorClosed', label: 'Türen schließen · sichtbare Seite' },
      { value: 'on', label: 'Türen öffnen · Gegenseite' },
      { value: 'off', label: 'Türen schließen · Gegenseite' },
    ],
  };
}
export function ccPreviewMotion(
  asset: LabAsset,
  state: LabState,
): CcBogieMotion {
  if (/^cc:sax(C95|BC01):/.test(asset.kind)) return { front: 0, rear: 0 };
  const p = objectPreview(state, asset),
    limit = Math.PI / 12;
  const theta =
    p.value === 'rolling'
      ? Math.sin(((p.elapsed ?? 0) * Math.PI) / 4) * limit
      : p.value === 'routeA'
        ? limit
        : p.value === 'routeB'
          ? -limit
          : p.value === 'routeC1'
            ? limit
            : 0;
  return { front: theta, rear: p.value === 'routeC1' ? 0 : -theta };
}

export function ccPreviewVehicleMotion(asset: LabAsset, state: LabState) {
  const p = objectPreview(state, asset);
  return ['rolling', 'doorOpen', 'doorClosed', 'on', 'off'].includes(p.value)
    ? coachPreviewMotion(asset, state)
    : closedCcMotion();
}
