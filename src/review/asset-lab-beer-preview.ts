import { beerStill, type BeerMotion } from '../rendering/beer-wagon-motion';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
const beerTitle = (ess: boolean) =>
  ess
    ? 'Esslinger · Türen und Fahrwerk'
    : 'Bierwagen · Eis, Türen und Fahrwerk';
export function beerPreview(kind: string): PreviewSpec {
  const ess = kind.startsWith('nm:esslingen');
  const states: PreviewSpec['states'] = [
    { value: 'doorOpen', label: 'Ladetüren öffnen' },
    { value: 'doorClosed', label: 'Ladetüren schließen' },
    { value: 'doorLeft', label: 'Ladetür links öffnen' },
    { value: 'doorRight', label: 'Ladetür rechts öffnen' },
    { value: 'rolling', label: 'Räder vorwärts' },
    { value: 'reverseRolling', label: 'Räder rückwärts' },
  ];
  if (!ess)
    states.unshift(
      { value: 'hatchOpen', label: 'Beide Eisklappen öffnen' },
      { value: 'hatchClosed', label: 'Beide Eisklappen schließen' },
    );
  if (ess || kind.includes(':cab'))
    states.push(
      { value: 'opening', label: 'Bremserhaustüren öffnen' },
      { value: 'closing', label: 'Bremserhaustüren schließen' },
      { value: 'on', label: 'Handbremse anziehen' },
      { value: 'off', label: 'Handbremse lösen' },
    );
  return {
    kind: 'vehicle',
    title: beerTitle(ess),
    duration: 2,
    states,
  };
}
export function beerMotion(a: LabAsset, state: LabState): BeerMotion {
  const { value, elapsed } = objectPreview(state, a);
  if (elapsed === null)
    return a.kind === 'nm:esslingen-open'
      ? { ...beerStill, door: 1, side: 1 }
      : beerStill;
  const t = Math.max(0, Math.min(1, elapsed / 2)),
    f = t * t * (3 - 2 * t);
  if (value === 'rolling' || value === 'reverseRolling')
    return {
      ...beerStill,
      wheel: elapsed * (value === 'rolling' ? -1.3 : 1.3),
    };
  if (value === 'doorLeft' || value === 'doorRight')
    return { ...beerStill, door: f, side: value === 'doorLeft' ? -1 : 1 };
  const poses: Partial<Record<typeof value, Partial<BeerMotion>>> = {
    hatchOpen: { ice: f },
    hatchClosed: { ice: 1 - f },
    doorOpen: { door: f },
    doorClosed: { door: 1 - f },
    opening: { cab: f },
    closing: { cab: 1 - f },
    on: { brake: f },
    off: { brake: 1 - f },
  };
  return { ...beerStill, ...poses[value] };
}
