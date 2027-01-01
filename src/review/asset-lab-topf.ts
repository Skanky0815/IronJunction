import { pfalzTopfTypes, bayernTopfTypes, type Topf } from '../shared/topf';
import { placedTopf, topfAnchors } from '../rendering/topf-model';
import { placedStationPerson } from '../rendering/station-people-model';
import { point, transform } from '../rendering/modular/assembly';
import type { LabAsset, LabPreviewState } from './asset-lab-state';
import type { PreviewSpec } from './asset-lab-preview-model';

export const pfalzSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'topf-pfalz';
export const bareSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'topf-leer';
export const topfSetup = () =>
  bareSetup() ||
  pfalzSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'topf');
export const topfSideView = () =>
  topfSetup() &&
  new URLSearchParams(location.search).get('ansicht') === 'seite';
function samples(pf: boolean) {
  return bareSetup()
    ? [
        bayernTopfTypes[0],
        bayernTopfTypes[1],
        bayernTopfTypes[2],
        bayernTopfTypes[7],
        ...pfalzTopfTypes.slice(0, 2),
      ]
    : pf
      ? pfalzTopfTypes.flatMap((t) => [t, t])
      : [0, 1, 2, 3, 5, 7].map((n) => bayernTopfTypes[n]);
}
export function topfDefaults(): LabAsset[] {
  const pf = pfalzSetup();
  return [
    ...samples(pf).map((t, i) => ({
      id: (i % 2 ? 'B' : 'A') + (1 + Math.floor(i / 2)),
      kind:
        'wagon:topf:' + t.id + (topfSideView() || (pf && i % 2) ? ':side' : ''),
      x: i % 2 ? 7 : -7,
      y: -12 + 8 * Math.floor(i / 2),
      angle:
        topfSideView() || (pf && i % 2)
          ? 0
          : pf
            ? (i === 2 ? Math.PI : 0) + 0.2
            : i % 2
              ? Math.PI + 0.2
              : 0.2,
    })),
    { id: 'REF', kind: 'interlocking', x: 0, y: 14, angle: 0 },
  ];
}
export function describeTopf() {
  if (bareSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Topfwagen · Ohne Töpfe';
    document.querySelector('footer')!.textContent =
      '1 · Heufeld   |   2 · Blatt 409   |   3 · Pfalzbahn   |   REF Stellwerk';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent = pfalzSetup()
    ? 'Pfalzbahn · Blatt 176 · Studien'
    : 'Bayern · P · Säuretopfwagen';
  document.querySelector('footer')!.textContent = pfalzSetup()
    ? '1 · 9,00 m   |   2 · 9,47 m   |   3 · BASF nach Modellvorlage, historisch unbestätigt   |   REF Stellwerk'
    : '1 · Heufeld 1894 und 1903   |   2 · Blatt 409 I   |   3 · Blatt 409 II   |   REF Stellwerk';
}
const empty = { value: 'empty', label: 'Leer · ohne Töpfe' } as const;
const rolling = { value: 'rolling', label: 'Fahrt · mit Töpfen' } as const;
export const topfPreview: PreviewSpec = {
  kind: 'vehicle',
  title: 'Topfwagen · Testgleis',
  duration: 8,
  states: [
    ...(bareSetup() ? [empty, rolling] : [rolling, empty]),
    { value: 'reverseRolling', label: 'Rückfahrt' },
    { value: 'doorLeft', label: 'Umschlag links' },
    { value: 'doorRight', label: 'Umschlag rechts' },
  ],
};
export function topfScene(
  t: Topf,
  angle: number,
  { elapsed, value }: LabPreviewState,
) {
  const time = elapsed ?? 0;
  if (value === 'empty') return placedTopf({ ...t, bare: true }, angle);
  if (value === 'rolling' || value === 'reverseRolling')
    return placedTopf(t, angle, time * (value === 'rolling' ? 5 : -5));
  const parts = placedTopf(t, angle);
  if (time <= 0 || time >= 8) return parts;
  const side = value === 'doorLeft' ? -1 : 1;
  const work = topfAnchors(t)['work:' + side];
  const distance = Math.min(3, time, 8 - time);
  const origin = transform(
    point(work.x - 3 + distance, work.y),
    point(),
    angle,
  );
  const yaw =
    angle + (time < 3 ? 0 : time > 5 ? Math.PI : (-side * Math.PI) / 2);
  const step = distance === 3 ? -1 : Math.floor(time * 16) % 16;
  return [
    ...parts,
    ...placedStationPerson('worker', origin, yaw, false, 'original', step),
  ];
}
