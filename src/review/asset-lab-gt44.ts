import { gt44Vehicle } from '../test-levels/levels/gt44';
import { GT44 } from '../shared/gt44-geometry';
import { placedGt44 } from '../rendering/gt44-model';
import { localViews } from './asset-lab-glaskasten';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const gt44Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'gt44';
export const gt44Model = {
  lengthHalf: GT44.length / 2,
  model: (
    angle: number,
    phase: number,
    variant: string,
    service?: Parameters<typeof placedGt44>[4],
  ) => placedGt44(angle, phase, variant, 0, service),
};
export function gt44Catalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(localViews())
      .filter(([v]) => v !== 'cab')
      .map(([variant, label]) => [
        'gt44:' + variant,
        {
          label: 'Gt 2×4/4 · 5751 · ' + label,
          prefix: 'GT-',
          category: 'vehicle',
          object: { type: 'gt44', variant },
          vehicle: gt44Vehicle,
        },
      ]),
  );
}
export function gt44Defaults(): LabAsset[] {
  return [
    { id: 'A1', kind: 'gt44:model', x: 0, y: -7.5, angle: 0.24 },
    { id: 'A2', kind: 'gt44:model', x: 0, y: 0.8, angle: Math.PI + 0.24 },
    { id: 'B1', kind: 'gt44:side', x: 0, y: 9.1, angle: 0 },
    { id: 'B2', kind: 'gt44:chassis', x: 0, y: 12.3, angle: 0 },
    { id: 'REF', kind: 'interlocking', x: 15, y: 1, angle: 0 },
  ];
}
export function describeGt44() {
  document.querySelector('.toolbar > span')!.textContent =
    'Bayerische Gt 2×4/4 · 5751 · Maffei · 17,50 m';
  document.querySelector('footer')!.textContent =
    'Mallet · Erste Serie 1913/14 · Radlauf über den Animationstest, Gelenk im Asset-Editor';
}
