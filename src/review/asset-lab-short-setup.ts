import { saxA7Numbers, saxA7Wagon } from './saxon-a7';
export const saxA7Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxa7';
import { saxA6Numbers, saxA6Wagon } from './saxon-a6';
export const saxA6Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxa6';
import { workNumber, workVariants } from '../shared/work-wagon-variants';
import { railwayIds, railways } from '../shared/railways';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const shortSetup = () =>
  saxA7Setup() ||
  saxA6Setup() ||
  workSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'a6-a7');
const columns = ['omku:plain', 'omku:cab', 'kr:plain', 'kr:cab'];
const views = {
  model: 'Leer',
  side: 'Seitenporträt',
  loaded: 'Beladen',
  open: 'Geöffnet',
  opposite: 'Gegenseite',
};

export function addShortVariants(result: Record<string, Definition>) {
  addWorkViews(result);
  addSaxShort(result, false);
  addSaxShort(result, true);
  for (const column of columns) {
    const key = 'wagon:' + column,
      base = result[key];
    const variants = column.startsWith('omku')
      ? { ...views, gravel: 'Schotter' }
      : views;
    for (const administration of railwayIds)
      for (const [variant, title] of Object.entries(variants)) {
        result[key + ':' + administration + ':' + variant] = {
          ...base,
          label: base.label + ' · ' + railways[administration] + ' · ' + title,
          object: { type: 'shortWagon', variant },
          vehicle: () => {
            const v = base.vehicle!();
            return {
              ...v,
              administration,
              load: variant === 'loaded' || variant === 'gravel' ? 15 : 0,
              cargo: variant === 'gravel' ? 'Schotter' : v.cargo,
            };
          },
        };
      }
  }
}

export function shortDefaults(): LabAsset[] {
  if (saxA6Setup() || saxA7Setup()) return saxShortDefaults(saxA7Setup());
  if (workSetup()) return workDefaults();
  return [
    ...columns.flatMap((column, i) =>
      Object.keys(views).map((view, j) => ({
        id: (i < 2 ? 'A6' : 'A7') + (i % 2 ? 'B' : 'A') + (j + 1),
        kind: 'wagon:' + column + ':' + railwayIds[j] + ':' + view,
        x: (i - 1.5) * 9.4,
        y: -20 + j * 7.6,
        angle:
          view === 'side' ? 0 : view === 'opposite' ? Math.PI + 0.21 : 0.19,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 20.8, angle: 0 },
  ];
}

export function describeShort() {
  if (saxA7Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Sachsen · Km · Bauart A7';
    document.querySelector('footer')!.textContent =
      '26971 mit Bremserhaus · 36978 ohne Handbremse · leer, Profil, Kalk, geöffnet, Gegenseite · REF Stellwerk';
    return;
  }
  if (saxA6Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Sachsen · Omk(u) · Bauart A6';
    document.querySelector('footer')!.textContent =
      '46954 mit Bremserhaus · 46770 ohne Handbremse · leer, Profil, Kohle, geöffnet, Gegenseite · REF Stellwerk';
    return;
  }
  if (workSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'X · Arbeitswagen der Länderbahnen · 7 m über Puffer';
    document.querySelector('footer')!.textContent =
      '1 Bremserhaus · 2 ohne Bremsstand · 3 Handbremsbühne · oben Modell, Mitte Profil, unten Gegenseite · REF Stellwerk';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Omk[u] · A6 und Kr · A7';
  document.querySelector('footer')!.textContent =
    'Links A6, rechts A7 · je 6,60 m ohne und 7,30 m mit Handbremse · Preußen leer, Bayern im Profil, Sachsen beladen, Württemberg geöffnet, Baden von der Gegenseite · REF Stellwerk';
}

export const workSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'x';
const workViews = {
  model: 'Modell',
  side: 'Seitenporträt',
  opposite: 'Gegenseite',
  empty: 'Leer',
  open: 'Geöffnet',
  half: 'Schotter 5 t',
  loaded: 'Schotter 10 t',
  sleepers: 'Schwellen',
  rails: 'Schienen',
};
type View = keyof typeof workViews;

function loadFor(view: View, i: number) {
  if (i === 2 && ['model', 'side', 'opposite'].includes(view))
    return { cargo: 'Schnittholz', load: 10 };
  if (view === 'loaded' || view === 'half')
    return { cargo: 'Schotter', load: view === 'half' ? 5 : 10 };
  if (view === 'sleepers') return { cargo: 'Schwellen', load: 10 };
  if (view === 'rails') return { cargo: 'Bahnmaterial', load: 10 };
  return { cargo: 'Leer', load: 0 };
}

function addWorkViews(result: Record<string, Definition>) {
  for (const [i, { key, name, number, stand }] of workVariants.entries()) {
    const base =
      result['wagon:' + key + ':' + (stand === 'house' ? 'cab' : 'plain')];
    for (const administration of railwayIds)
      for (const variant of Object.keys(workViews) as View[])
        result['wagon:x:' + key + ':' + administration + ':' + variant] = {
          ...base,
          label: [
            'Wagen',
            'X',
            'Arbeitswagen',
            name,
            railways[administration],
            workViews[variant],
          ].join(' · '),
          object: { type: 'shortWagon', variant },
          vehicle: () => ({
            ...base.vehicle!(),
            administration,
            number: workNumber(administration, number),
            ...loadFor(variant, i),
          }),
        };
  }
}

function workDefaults(): LabAsset[] {
  return [
    ...workVariants.flatMap(({ key }, i) =>
      ['model', 'side', 'opposite'].map((view, j) => ({
        id: 'X' + (i + 1) + ['a', 'b', 'c'][j],
        kind: [
          'wagon',
          'x',
          key,
          railwayIds[(i + (j === 2 ? 3 : 0)) % railwayIds.length],
          view,
        ].join(':'),
        x: -14 + i * 9.4,
        y: -6.8 + 7.1 * j,
        angle:
          view === 'side' ? 0 : view === 'opposite' ? Math.PI + 0.29 : 0.14,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 14.8, y: 1.6, angle: 0 },
  ];
}

function addSaxShort(result: Record<string, Definition>, kr: boolean) {
  const wagon = kr ? saxA7Wagon : saxA6Wagon;
  const key = kr ? 'kr' : 'omku';
  for (const number of kr ? saxA7Numbers : saxA6Numbers) {
    const base =
      result['wagon:' + key + ':' + (wagon(number).brakeCab ? 'cab' : 'plain')];
    for (const [variant, title] of Object.entries(views)) {
      result[shortKind(kr, number, variant)] = {
        ...base,
        label: 'Sachsen · ' + (kr ? 'Km ' : 'Omk(u) ') + number + ' · ' + title,
        vehicle: () => wagon(number, variant === 'loaded' ? 15 : 0),
        object: { type: 'shortWagon', variant },
      };
    }
  }
}
function shortKind(kr: boolean, number: string, view: string) {
  return (kr ? 'saxa7:kr:' : 'saxa6:') + number + ':' + view;
}
function saxShortDefaults(kr: boolean): LabAsset[] {
  return [
    ...(kr ? saxA7Numbers : saxA6Numbers).flatMap((number, i) =>
      Object.keys(views).map((view, j) => ({
        id: 'V' + i + j,
        kind: shortKind(kr, number, view),
        x: i ? 5 : -5,
        y: -17 + j * 7.6,
        angle:
          view === 'side' ? 0 : view === 'opposite' ? Math.PI + 0.21 : 0.19,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 20.8, angle: 0 },
  ];
}
