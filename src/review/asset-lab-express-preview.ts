import { objectPreview } from './asset-lab-preview-model';
import type { PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { ExpressMotion } from '../rendering/express-coach-motion';
export const expressPreviewSpec = (pack = false): PreviewSpec => ({
  kind: 'vehicle',
  title: pack ? 'Packwagen · Gepäckwechsel' : 'D-Zugwagen · Einstiegstüren',
  duration: 2.5,
  states: [
    { value: 'doorOpen', label: 'Türen öffnen · sichtbare Seite' },
    { value: 'doorClosed', label: 'Türen schließen · sichtbare Seite' },
    { value: 'on', label: 'Türen öffnen · Gegenseite' },
    { value: 'off', label: 'Türen schließen · Gegenseite' },
  ],
});
export function expressPreviewMotion(
  asset: LabAsset,
  state: LabState,
): ExpressMotion {
  const p = objectPreview(state, asset);
  const t = Math.min(1, Math.max(0, (p.elapsed ?? 0) / 2.5));
  const ease = t * t * (3 - 2 * t);
  const opposite = ['on', 'off'].includes(p.value);
  return {
    loaded:
      /^express:(badPw06|elPp04):/.test(asset.kind) &&
      p.elapsed !== null &&
      (['off', 'doorClosed'].includes(p.value) ? t < 0.5 : t >= 0.5),
    door:
      p.elapsed === null
        ? 0
        : ['off', 'doorClosed'].includes(p.value)
          ? 1 - ease
          : ease,
    side: (Math.cos(asset.angle) >= 0 ? 1 : -1) * (opposite ? -1 : 1),
  };
}
