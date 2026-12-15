import { wagonClasses } from '../simulation/wagon-classes';
import {
  standardVariant,
  wagonVariantOptions,
} from '../simulation/vehicle-variants';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { modeledWagon, vehicleEntry } from '../rendering/vehicle-catalog';
import { mountedShunter } from '../rendering/personnel-mounts';
import { wagonPersonnelAnchor } from '../rendering/personnel-wagon-anchors';
import { rideStyle } from '../rendering/shunter-ride';
import { point, transform } from '../rendering/modular/assembly';
import type { LabAsset } from './asset-lab-state';

const params = () => new URLSearchParams(location.search);
export const reviewSetup = () => params().get('setup') === 'wagenpruefung';
export const reviewLabels = {
  'review-front': 'Wagen · vorn',
  'review-rear': 'Wagen · hinten',
};
export function reviewDefaults(): LabAsset[] {
  return [
    { id: 'V01', kind: 'personnel:review-front', x: -4, y: -5, angle: 0 },
    { id: 'H01', kind: 'personnel:review-rear', x: -4, y: 5, angle: Math.PI },
    { id: 'S01', kind: 'interlocking', x: 12, y: 0, angle: 0 },
  ];
}
const reviewCases = wagonClasses.flatMap((spec) =>
  wagonVariantOptions(spec).brakeCab.map((brakeCab) => {
    const v = wagonVehicle(
      spec,
      { id: 'pruefung', number: '1', owner: 'K.P.E.V.' },
      { ...standardVariant, brakeCab },
    );
    const cab =
      spec.cab === 'optional'
        ? brakeCab
          ? ' · mit Bremserhaus'
          : ' · ohne Bremserhaus'
        : '';
    return {
      v,
      key: spec.key + (brakeCab ? '-cab' : ''),
      group: spec.group,
      label: spec.mark + ' · ' + spec.name + cab,
    };
  }),
);
function selection() {
  const q = params();
  const cases = reviewCases.filter(
    (c) => c.group === (q.get('gruppe') === 'personen' ? 'Person' : 'Güter'),
  );
  const index = Math.max(
    0,
    cases.findIndex((c) => c.key === q.get('wagen')),
  );
  return {
    cases,
    index,
    v: cases[index].v,
    reverse: q.get('richtung') === 'links',
  };
}
export function reviewParts(variant: string, angle: number) {
  const { v, reverse } = selection();
  const end = variant === 'review-front' ? 1 : -1;
  const facing = reverse ? (end === 1 ? -1 : 1) : end;
  const body = modeledWagon(v);
  if (!body) return [];
  const stand = wagonPersonnelAnchor(v, end);
  const rider = stand ? mountedShunter(stand, facing, rideStyle(v, end)) : [];
  return [...body.parts, ...rider].map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
function change(key: string, value: string) {
  const url = new URL(location.href);
  url.searchParams.set(key, value);
  if (key === 'gruppe') url.searchParams.delete('wagen');
  location.assign(url);
}
function dropdown(
  name: string,
  key: string,
  options: string[][],
  value: string,
) {
  const select = document.createElement('select');
  select.setAttribute('aria-label', name);
  select.style.cssText = 'width:auto;max-width:28vw;margin:0';
  for (const [id, label] of options) select.add(new Option(label, id));
  select.value = value;
  select.onchange = () => change(key, select.value);
  return select;
}
function step(label: string, key: string) {
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = () => change('wagen', key);
  return button;
}
export function describeReview() {
  const { cases, index, v, reverse } = selection();
  const bar = document.querySelector<HTMLElement>('.toolbar > span')!;
  bar.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap';
  bar.replaceChildren(
    groupSelect(cases[index].group),
    step('Zurück', cases.at(index - 1)!.key),
    dropdown(
      'Wagenbauart',
      'wagen',
      cases.map((c) => [c.key, c.label]),
      cases[index].key,
    ),
    index + 1 + ' / ' + cases.length,
    step('Weiter', cases[(index + 1) % cases.length].key),
    directionSelect(reverse),
  );
  const info = !vehicleEntry(v)?.parts
    ? 'Kein 3D-Modell verfügbar.'
    : ([1, -1] as const)
        .map(
          (end) =>
            (end === 1 ? 'V01 vorn' : 'H01 hinten') +
            (wagonPersonnelAnchor(v, end) ? '' : ' · kein Standplatz'),
        )
        .join(' · ');
  document.querySelector('footer')!.textContent =
    info +
    ' · S01 Stellwerk. Beide Wagen zeigen dieselbe Fahrtrichtung. Zum Prüfen der Gegenseite den Wagen auswählen und um 180° drehen.';
}

function groupSelect(group: string) {
  return dropdown(
    'Wagengruppe',
    'gruppe',
    [
      ['gueter', 'Güterwagen'],
      ['personen', 'Personen- und Gepäckwagen'],
    ],
    group === 'Person' ? 'personen' : 'gueter',
  );
}
function directionSelect(reverse: boolean) {
  return dropdown(
    'Fahrtrichtung',
    'richtung',
    [
      ['rechts', 'Fahrt →'],
      ['links', 'Fahrt ←'],
    ],
    reverse ? 'links' : 'rechts',
  );
}
