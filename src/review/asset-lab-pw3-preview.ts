import type { Pw3Motion } from '../rendering/pw3-animation';
import type { LabAsset, LabState } from './asset-lab-state';
import { objectPreview } from './asset-lab-preview-model';
import type { PreviewSpec } from './asset-lab-preview-model';

export const pw3PreviewSpec = (): PreviewSpec => ({
  kind: 'vehicle',
  title: 'Pw3: Schiebetür und Pakete',
  duration: 3,
  states: [
    { value: 'doorOpen', label: 'Tür öffnen · beladen' },
    { value: 'doorClosed', label: 'Tür schließen · beladen' },
    { value: 'empty', label: 'Tür öffnen · leer' },
    { value: 'off', label: 'Tür schließen · leer' },
  ],
});
export function pw3PreviewMotion(asset: LabAsset, state: LabState): Pw3Motion {
  const preview = objectPreview(state, asset);
  const t = Math.min(1, Math.max(0, (preview.elapsed ?? 0) / 3));
  const eased = t * t * (3 - 2 * t);
  const closing = preview.value === 'doorClosed' || preview.value === 'off';
  return {
    door: closing ? 1 - eased : eased,
    loaded: preview.value === 'doorOpen' || preview.value === 'doorClosed',
  };
}
