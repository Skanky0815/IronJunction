import {
  schwerinKeys,
  schwerinNumber,
  type SchwerinKey,
} from '../shared/schwerin';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonClasses } from '../simulation/wagon-classes';
export const schwerinSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'schwerin';
export function schwerinVehicle(key: SchwerinKey) {
  const spec = wagonClasses.find((c) => c.key === key)!;
  return wagonVehicle(spec, {
    id: key,
    number: schwerinNumber(key)!,
    owner: 'M.F.F.E.',
    administration: 'mecklenburg',
  });
}
const views = {
  mffec3: ['coach-side:mffec3', 'coach-model:mffec3'],
  mffed3i: ['express:mffed3i:side', 'express:mffed3i:model'],
  mffepw3: ['pw3:mffepw3-side', 'wagon:mffepw3:plain'],
};
export function schwerinDefaults() {
  return [
    ...schwerinKeys.flatMap((key, i) =>
      [0, 1, 2].map((row) => ({
        id: schwerinNumber(key)!.replace(' ', '') + 'ABC'[row],
        kind: views[key][row === 0 ? 0 : 1],
        x: (i - 1) * 14.4,
        y: (row - 1) * 8,
        angle: row === 0 ? 0 : (row === 2 ? Math.PI : 0) + 0.12,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 18, angle: 0 },
  ];
}
export function describeSchwerin() {
  document.querySelector('.toolbar > span')!.textContent =
    'M.F.F.E. · Reisezug Schwerin';
  document.querySelector('footer')!.textContent =
    '486 · III. Klasse mit Bremserhaus / 508 · IV. Klasse mit offenen Bühnen / P 860 · Gepäckwagen';
}
