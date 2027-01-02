import { oldCars } from '../simulation/wagon-classes-oldenburg';
import { purchasedVehicle } from '../simulation/procurement';
import { salonKeys, saloons, type Saloon } from '../shared/three-axle-coaches';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export { salonKeys };
export function salonPreview(id: Saloon) {
  return wagonVehicle(
    wagonClasses.find((c) => c.key === id)!,
    {
      id,
      number: saloons[id].number,
      owner: 'G.O.E.',
      administration: 'oldenburg',
    },
  );
}
import { oldPost } from '../shared/bay-local-spec';
export function oldPostPreview() {
  return purchasedVehicle({
    model: oldPost.name,
    serial: 1,
    id: 'oldPost',
    administration: 'oldenburg',
    pickup: null,
    visit: null,
    time: 0,
  });
}
export const salonSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'old-salon';
export const oldKeys = ['oldC', 'oldABC'] as const;
const postSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'old-post';
export const oldSetup = () =>
  postSetup() ||
  salonSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'old-wagen');
export function oldPreview(id: (typeof oldKeys)[number]) {
  return purchasedVehicle({
    model: id === 'oldC' ? oldCars.oldC.name : oldCars.oldABC.model,
    serial: 1,
    id,
    administration: 'oldenburg',
    pickup: null,
    visit: null,
    time: 0,
  });
}
export function oldDefaults() {
  if (postSetup())
    return [
      { id: 'post1', kind: 'local:oldPost:model', x: 0, y: -5, angle: 0 },
      { id: 'post2', kind: 'local:oldPost:model', x: 0, y: 0, angle: Math.PI },
      { id: 'post3', kind: 'local:oldPost:inside', x: 0, y: 5, angle: 0 },
      { id: 'REF', kind: 'interlocking', x: 0, y: 11, angle: 0 },
    ];
  return [
    ...(salonSetup() ? salonKeys : oldKeys).flatMap((k, i) =>
      [0, Math.PI + 0.2].map((angle, j) => ({
        id: k + j,
        kind: salonSetup()
          ? 'express:' + k + ':model'
          : i
            ? 'express:oldABC:model'
            : 'local:oldC:model',
        x: 0,
        y: i * 12 + j * 5.7 - 10,
        angle,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 16, angle: 0 },
  ];
}
export function describeOldenburg() {
  document.querySelector('.toolbar > span')!.textContent = postSetup()
    ? 'Oldenburg · PwPost vor 1897'
    : salonSetup()
      ? 'Oldenburg · Salon3 Nr. 1 und 26'
      : 'Oldenburg · C 2762 und ABC4ü 652';
  document.querySelector('footer')!.textContent =
    'Beide Seiten · REF Stellwerk';
}
