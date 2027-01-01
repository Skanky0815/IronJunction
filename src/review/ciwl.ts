import { ciwlStudies, ciwlKeys, type CiwlStudy } from '../shared/ciwl-studies';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function ciwlPreview(key: CiwlStudy) {
  return wagonVehicle(
    wagonClasses.find((w) => w.key === key)!,
    { id: key, number: ciwlStudies[key].number, owner: 'CIWL' },
  );
}
export const ciwlSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'ciwl';
export function ciwlDefaults() {
  return [
    ...ciwlKeys.flatMap((k, i) =>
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
export function describeCiwl() {
  document.querySelector('.toolbar > span')!.textContent =
    'CIWL · Schlafwagen 1868 und Postgepäckwagen 1180';
  document.querySelector('footer')!.textContent =
    'CIWL · Beide Seiten · REF Stellwerk';
}
