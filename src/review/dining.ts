import { diningCars, diningKeys, type Dining } from '../shared/dining-coaches';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function diningPreview(key: Dining) {
  const c = diningCars[key];
  return wagonVehicle(
    wagonClasses.find((w) => w.key === key)!,
    { id: key, number: c.number, owner: c.operator },
  );
}
export const diningSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'speisewagen';
export function diningDefaults() {
  return [
    ...diningKeys.flatMap((k, i) =>
      [0, Math.PI].map((angle, j) => ({
        id: k + j,
        kind: 'express:' + k + ':model',
        x: 0,
        y: i * 11 + j * 5 - 8,
        angle,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 14, angle: 0 },
  ];
}
export function describeDining() {
  document.querySelector('.toolbar > span')!.textContent =
    'Speisewagen · CIWL 1883 und DESG Hannover 0758';
  document.querySelector('footer')!.textContent =
    'Beide Seiten · REF Stellwerk';
}
