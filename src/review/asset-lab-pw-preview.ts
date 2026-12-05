import { pwDemoMotion } from '../rendering/pw-demo-motion';
import type { PreviewSpec } from './asset-lab-preview-model';
import { objectPreview } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { PwMotion } from '../rendering/pw-motion';

export function pwPreviewSpec(): PreviewSpec {
  return {
    kind: 'vehicle',
    title: 'Pw · Schiebetüren und Gepäck',
    duration: 6,
    states: [
      { value: 'on', label: 'Tür öffnen und schließen' },
      { value: 'doorOpen', label: 'Öffnen · Gepäckkisten' },
      { value: 'doorClosed', label: 'Schließen · Gepäckkisten' },
      { value: 'empty', label: 'Öffnen · leer' },
    ],
  };
}
export function pwPreviewMotion(asset: LabAsset, state: LabState): PwMotion {
  const p = objectPreview(state, asset);
  if (p.value === 'on') return pwDemoMotion(p.elapsed ?? 0);
  const t = Math.min(1, (p.elapsed ?? 0) / 4),
    ease = t * t * (3 - 2 * t);
  return {
    door: p.value === 'doorClosed' ? 1 - ease : ease,
    loaded: p.value !== 'empty',
  };
}
