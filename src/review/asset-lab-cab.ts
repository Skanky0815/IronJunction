import type { CabProfile, CabReadings } from '../shared/cab-profile';
import type { LabAsset, LabState } from './asset-lab-state';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';

export const cabPreviewSpec = (profile: CabProfile): PreviewSpec => ({
  kind: 'vehicle',
  title: profile.label + ' · Führerstand',
  duration: 8,
  states: [
    { value: 'halt', label: 'Stand · Zugbremse angelegt' },
    { value: 'rolling', label: 'Anfahren · vorwärts' },
    { value: 'reverseRolling', label: 'Anfahren · rückwärts' },
    { value: 'closing', label: 'Regler schließen und bremsen' },
  ],
});
export function cabPreview(
  profile: CabProfile,
  asset: LabAsset,
  state: LabState,
): CabReadings {
  const { value, elapsed } = objectPreview(state, asset);
  const t = Math.min(1, (elapsed ?? 0) / 8);
  const braking = value === 'closing';
  const power = regulator(value, t);
  return {
    brake:
      value === 'halt'
        ? 100
        : braking
          ? Math.round(Math.max(0, 2 * t - 1) * 100)
          : 0,
    locoBrake: braking ? Math.round(t * 50) : 0,
    throttle: power * 100,
    direction:
      value === 'halt'
        ? 0
        : (value === 'reverseRolling' ? -profile.cutoff : profile.cutoff) *
          (braking ? 1 - t : Math.min(1, t * 5)),
    speed: (braking ? 1 - t : value === 'halt' ? 0 : t) * 8,
    drainsOpen: !braking && power > 0 && t < 0.4,
    boilerBar:
      profile.boilerBar -
      (braking ? 1 - t : value === 'halt' ? 0 : t) * profile.pressureDropBar,
  };
}
function regulator(value: string, t: number) {
  if (value === 'closing') return Math.max(0, 1 - t * 4);
  return value === 'halt' ? 0 : Math.min(1, t * 2);
}
