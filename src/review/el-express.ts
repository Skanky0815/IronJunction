import { elExpress, type ElExpress } from '../shared/bad-express';
import { wagonClass } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function elExpressPreview(key: ElExpress) {
  const spec = elExpress[key];
  return wagonVehicle(wagonClass(spec.model)!, {
    id: key,
    number: spec.number,
    owner: 'E.L.',
    administration: 'elsass',
  });
}

export function describeRegional(el: boolean) {
  document.querySelector('.toolbar > span')!.textContent = el
    ? 'E.L. · Gastell'
    : 'Badische D-Zugwagen · 1906/07';
  document.querySelector('footer')!.textContent =
    (el ? 'PPü 40340 · ABBü 1901' : 'PPü 14536 · ABBü 13898 · CCü 14001') +
    ' · Abteil- und Gangseite';
}

export const elSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'el-schnellzug';
