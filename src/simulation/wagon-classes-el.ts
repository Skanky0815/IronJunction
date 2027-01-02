import { talbots } from '../shared/el-talbot';
import { freightLoad } from './wagon-cargo';
import { COACH_TEMPLATES, elAb3, elAb3Keys } from '../shared/coach-templates';
import { elGci } from '../shared/el-gci';
import { localBase } from '../shared/bay-local-spec';
import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import type { WagonDraft } from './wagon-classes';
import { coveredGoods, coveredInfo } from './wagon-classes-saxon-freight';

export const elCoveredWagons: WagonDraft[] = [false, true].map(
  (cab): WagonDraft => ({
    key: cab ? 'elgmcab' : 'elgm',
    ...FLAT_WAGON_VARIANTS[cab ? 'elgm-cab' : 'elgm'],
    mark: 'Gm',
    name: 'E.L. Gm ' + (cab ? 'mit Bremserhaus' : 'ohne Bremse'),
    group: 'Güter',
    shape: 'covered',
    pattern: 'E.L. · II b 3 · Skizze 83',
    since: cab ? 1899 : 1898,
    axles: 2,
    weight: cab ? 10.255 : 9.21,
    capacity: 15,
    cab: cab ? 'always' : 'none',
    ...(cab ? {} : { brakeAlternative: 'elgmcab' }),
    loads: ['Stückgut', 'Kartoffeln', 'Getreidesäcke'],
    goods: coveredGoods(15),
    assumed: cab ? ['Bremsgewicht'] : [],
    info: coveredInfo(15, cab),
  }),
);

export function elGmNumber(cab: boolean, serial: number) {
  const count = cab ? 9 : 61;
  return String(
    serial <= count
      ? (cab ? 33184 : 33106) + serial - 1
      : 35000 + 2 * (serial - count - 1) + Number(cab),
  );
}

export const elOpenWagons: WagonDraft[] = [false, true].map(
  (braked): WagonDraft => ({
    key: braked ? 'eloqrcab' : 'eloqr',
    ...FLAT_WAGON_VARIANTS[braked ? 'eloqr-cab' : 'eloqr'],
    mark: 'Oqr',
    name: 'E.L. Oqr ' + (braked ? 'mit offener Bremserbühne' : 'ohne Bremse'),
    group: 'Güter',
    shape: 'open',
    pattern: 'E.L. · Oqr · Skizze 129',
    since: 1871,
    axles: 2,
    weight: braked ? 5.47 : 4.975,
    capacity: 10,
    cab: 'none',
    ...(braked ? {} : { brakeAlternative: 'eloqrcab' }),
    loads: ['Kohle'],
    goods: [{ commodity: 'Kohle', amount: 10, duration: 100 }],
    assumed: ['Höchstgeschwindigkeit', ...(braked ? ['Bremsgewicht'] : [])],
    info:
      'Kurzer offener Zweiachser mit abnehmbaren Wänden für 10 t Kohle. ' +
      (braked
        ? 'Die Handbremse wirkt nur bei besetzter Bühne.'
        : 'Ungebremste Ausführung.'),
  }),
);

const unbrakedNumbers = [2406, 2411, 2482, 2508];
export const elHoppers = talbots.map((t): WagonDraft => {
  const short = t.key === 'el425';
  return {
    key: t.key,
    model: t.model,
    mark: short ? 'Omt' : 'OOmt(u)',
    name: 'E.L. Talbot-Erzwagen',
    pattern: short ? 'E.L. · Skizze 425' : 'E.L. · Skizze 449/492',
    since: short ? 1903 : 1907,
    group: 'Güter',
    shape: 'hopper',
    axles: t.axles.length,
    axleBase: short ? t.base : 1.7,
    ...(!short && { bogieBase: t.base }),
    length: t.length,
    weight: t.weight,
    capacity: t.capacity,
    cab: short ? 'always' : 'none',
    loads: ['Eisenerz'],
    goods: [freightLoad('Eisenerz', t.capacity, 4)],
    assumed: ['Bremsgewicht', 'Anstrich'],
    info: 'Selbstentladewagen für Eisenerz mit vier Schütten je Seite. Benötigt einen passenden Erzauftrag.',
  };
});
function longHopperNumber(n: number) {
  if (n <= 5) return 21527 + n;
  if (n <= 15) return 22249 + n;
  return n <= 42 ? 24478 + n : 54001 + 2 * (n - 43);
}
export const elKey = /^el(gm|oqr|Dietrich|Man|Pp04|Abb97|065|069|073|425|449)/;
const gciAssumptions = [
  'Bremsgewicht',
  'Höchstgeschwindigkeit',
  'Schiebetüren',
  'Anstrich',
];
function shortHopperNumber(n: number) {
  return n <= 46 ? 20191 + n : 54000 + 2 * (n - 47);
}
export function elNumber(key: string, serial: number) {
  if (key === 'el425') return String(shortHopperNumber(serial));
  if (key === 'el449') return String(longHopperNumber(serial));
  if (key === 'el073')
    return String(
      serial <= 64
        ? 1203 + serial
        : serial <= 119
          ? 1148 + serial - 64
          : 52000 + serial - 120,
    );
  if (key === 'el065')
    return String(serial <= 7 ? 886 + serial : 50000 + 2 * (serial - 8));
  if (key === 'el069')
    return String(serial <= 17 ? 912 + serial : 50001 + 2 * (serial - 18));
  if (key === 'elAbb97')
    return String(serial <= 11 ? 1900 + serial : 41000 + 2 * (serial - 12));
  if (key === 'elPp04')
    return String(serial <= 6 ? 40339 + serial : 41001 + 2 * (serial - 7));
  if (key === 'elDietrich')
    return String(serial === 1 ? 32538 : 37000 + 2 * (serial - 2));
  if (key === 'elMan')
    return String(serial <= 53 ? 32538 + serial : 37001 + 2 * (serial - 54));
  if (key.startsWith('elgm')) return elGmNumber(key === 'elgmcab', serial);
  if (key === 'eloqr')
    return String(unbrakedNumbers[serial - 1] ?? 36001 + 2 * (serial - 5));
  return String(
    serial <= 23 ? 2405 + 5 * (serial - 1) : 36000 + 2 * (serial - 24),
  );
}

export const gciWagons = (['elDietrich', 'elMan'] as const).map(
  (key): WagonDraft => {
    const passenger = key === 'elDietrich',
      spec = elGci[key];
    return {
      key,
      model: spec.name,
      mark: 'Gci',
      name: passenger ? 'de Dietrich · III. Klasse' : 'MAN · Stückgut',
      group: passenger ? 'Person' : 'Güter',
      shape: passenger ? 'corridor' : 'covered',
      pattern: 'E.L. · Skizze 70',
      since: 1895,
      axles: 2,
      axleBase: localBase(key),
      length: spec.length,
      weight: passenger ? 11.09 : 10.76,
      capacity: passenger ? 0 : 5,
      cab: 'none',
      ...(passenger
        ? { seats: spec.seats + ' III. Klasse', loads: ['Reisende'] }
        : {
            loads: ['Stückgut'],
            goods: [{ commodity: 'Stückgut', amount: 5, duration: 38 }],
          }),
      assumed: gciAssumptions,
      info: 'Fakultativwagen mit offenen Bühnen. Die beim Kauf gewählte Einrichtung bleibt fest.',
    };
  },
);

export const elCompartments: WagonDraft[] = elAb3Keys.map((key): WagonDraft => {
  const { number, ...spec } = elAb3[key];
  return {
    group: 'Person',
    loads: ['Reisende'],
    model: 'AB3 · E.L. Gastell ' + spec.since,
    key,
    ...spec,
    cab: 'always',
    shape: 'compartment',
    mark: 'AB3',
    name: 'E.L. Gastell ' + spec.since,
    axles: 3,
    weight: 18,
    capacity: 0,
    seats: '5 I. · 27 II. Klasse',
    info:
      'Abteilwagen mit Tonnendach und seitlichen Laufbrettern nach dem Vorbild der Nr. ' +
      number +
      '.',
    assumed: ['Eigengewicht', 'Höchstgeschwindigkeit'],
  };
});

elCompartments.push({
  ...COACH_TEMPLATES.el073,
  key: 'el073',
  mark: 'D3',
  name: 'E.L. de Dietrich 1907',

  group: 'Person',
  shape: 'compartment',
  weight: 17,
  capacity: 0,
  axles: 3,
  cab: 'always',
  loads: ['Reisende'],
  seats: '60 Plätze IV. Klasse',
  assumed: ['Eigengewicht', 'Höchstgeschwindigkeit', 'Anstrich'],
  info: 'Abteilwagen IV. Klasse mit Laternendach und Bremserhaus.',
});
