import { prCompartment } from '../shared/pr-local';
import { localPostSpec } from './asset-lab-local-post';
import type { CoachMotion } from '../rendering/compartment-coach-motion';
import type { LabAsset, LabState } from './asset-lab-state';
import { objectPreview } from './asset-lab-preview-model';
import type { PreviewSpec } from './asset-lab-preview-model';

export const coachPreviewSpec = (): PreviewSpec => ({
  kind: 'vehicle',
  title: 'Abteilwagen: Türen und Radlauf',
  duration: 8,
  states: [
    { value: 'rolling', label: 'Räder drehen · Standprüfung' },
    { value: 'doorOpen', label: 'Türen öffnen · sichtbare Seite' },
    { value: 'doorClosed', label: 'Türen schließen · sichtbare Seite' },
    { value: 'on', label: 'Türen öffnen · Gegenseite' },
    { value: 'off', label: 'Türen schließen · Gegenseite' },
  ],
});
export function coachPreviewMotion(
  asset: LabAsset,
  state: LabState,
): CoachMotion {
  const preview = objectPreview(state, asset);
  const t = Math.min(1, Math.max(0, (preview.elapsed ?? 0) / 2.5));
  const eased = t * t * (3 - 2 * t);
  const opposite = preview.value === 'on' || preview.value === 'off';
  const closing = preview.value === 'doorClosed' || preview.value === 'off';
  return {
    door: preview.value === 'rolling' ? 0 : closing ? 1 - eased : eased,
    wheelAngle:
      preview.value === 'rolling' ? -((preview.elapsed ?? 0) * 0.65) / 0.5 : 0,
    doorSide: (Math.cos(asset.angle) >= 0 ? 1 : -1) * (opposite ? -1 : 1),
  };
}

function freightPreview(variant: string) {
  if (/^(bayNmi|bayNwl|oldPost):/.test(variant)) {
    const spec = localPostSpec(true);
    return {
      ...spec,
      title: variant.startsWith('oldPost:')
        ? 'PwPost · Flügeltüren und Radlauf'
        : 'Schiebetüren, Stückgut und Radlauf',
      states: spec.states.filter((s) => !s.value.startsWith('hatch')),
    };
  }
  if (/^pr(PPost86|Pwi99):/.test(variant))
    return { ...localPostSpec(true), title: 'Ladetüren, Bühne und Radlauf' };
  if (variant.startsWith('elMan:'))
    return {
      ...localPostSpec(true),
      title: 'Gci · Stückgut, Bühnen und Radlauf',
    };
  if (variant.startsWith('wueGep:'))
    return {
      ...localPostSpec(true),
      title: 'GEP · Expressgut, Bühnen und Radlauf',
    };
}
export function localPreviewSpec(variant: string): PreviewSpec {
  const freight = freightPreview(variant);
  if (freight) return freight;
  if (variant.startsWith('gwl:')) return localPostSpec(true);
  if (variant.startsWith('pwpostl:')) return localPostSpec();
  if (prCompartment(variant.split(':')[0])) return coachPreviewSpec();
  const spec = coachPreviewSpec();
  if (variant.startsWith('cl06b:'))
    spec.states.push(
      { value: 'hatchOpen', label: 'Dienstabteil öffnen' },
      { value: 'hatchClosed', label: 'Dienstabteil schließen' },
    );
  return {
    ...spec,
    title: 'Lokalbahnwagen · Stirntüren, Bühnengitter und Radlauf',
  };
}
