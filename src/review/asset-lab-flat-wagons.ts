import { elGmWagon } from './el-gm';
import { rmSetup, describeRm, saxonDefaults } from './asset-lab-saxon-stakes';
import { describeOstbahn } from './asset-lab-ostbahn';
import { bay351Wagon } from '../test-levels/levels/bay351';
import { bay349Wagon } from '../test-levels/levels/bay349';
import { bay356Wagon } from '../test-levels/levels/bay356';
import { bay358Wagon } from '../test-levels/levels/bay358';
import { bay309Wagon } from '../test-levels/levels/bay309';
import {
  sax416Wagon,
  sax322Wagon,
  earlyGmWagon,
  saxGmWagon,
  sax316Wagon,
  sax349Wagon,
  sax447Wagon,
  sax484Wagon,
} from './sax447';
import { kaiserstuhlWagon } from './kaiserstuhl';
import { bay313Wagon } from '../test-levels/levels/bay313';
import { bay310Wagon } from '../test-levels/levels/bay310';
import { rmWagon, saxonWagon } from '../test-levels/saxon-wagon';
import {
  FLAT_WAGON_VARIANTS,
  bay310Loads,
} from '../shared/flat-wagon-variants';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { standardVariant } from '../simulation/vehicle-variants';
import {
  flatWagonSpec,
  type FlatWagonVariant,
} from '../rendering/flat-wagon-spec';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
function platformSetup() {
  const key =
    typeof location === 'undefined'
      ? null
      : new URLSearchParams(location.search).get('setup');
  return key === 'bay351' ||
    key === 'bay349' ||
    key === 'bay356' ||
    key === 'bay358'
    ? key
    : null;
}
const ostbahn = {
  elgm: ['elgm', 'elgm-cab'],
  saxearly: ['sax316gm98', 'sax316gm00'],
  saxgm: ['sax316gm', 'sax316gm-cab'],
  sax416: ['sax416', 'sax416-cab'],
  sax322: ['sax322', 'sax322-cab'],
  sax316: ['sax316', 'sax316-cab'],
  sax349: ['sax349', 'sax349-cab'],
  sax484: ['sax484', 'sax484-cab'],
  sax447: ['sax447', 'sax447-cab'],
  'bad-365': ['seg', 'seg-cab'],
  bay309: ['bay309', 'bay309-cab'],
  bay313: ['bay313', 'bay313-cab'],
} as const;
function ostbahnSetup() {
  const key =
    typeof location === 'undefined'
      ? null
      : new URLSearchParams(location.search).get('setup');
  return key && Object.hasOwn(ostbahn, key)
    ? (key as keyof typeof ostbahn)
    : null;
}
const bay310Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'bay310';
export const sax15Setup = () =>
  rmSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'sax15');
export const flatWagonsSetup = () =>
  !!platformSetup() ||
  !!ostbahnSetup() ||
  bay310Setup() ||
  sax15Setup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'flat-wagons');
const TYPES: FlatWagonVariant[] = ['iid5', 'iid5-cab', 'a11'];
const MODES = {
  model: 'Schrägansicht · leer',
  side: 'Seitenansicht',
  opposite: 'Gegenseite',
  front: 'Stirnseite',
  rear: 'Andere Stirnseite',
  boards: 'Bretterladung',
  'boards-low': 'Bretterladung · Teilmenge',
  steel: 'Profilstahl · Formbeispiel',
  logs: 'Rundholz',
  'logs-low': 'Rundholz · Teilmenge',
};
export const flatWagonName = (v: FlatWagonVariant) =>
  /^(elgm|seg|sax15-rm|sax316|sax322|sax416|sax349|sax447|sax484|bay313|bay309)/.test(
    v,
  )
    ? FLAT_WAGON_VARIANTS[v].model
    : v === 'bay351'
      ? 'Bayern · Rm Bay 01 · Blatt 351 mit Bremserhaus'
      : v === 'bay349'
        ? 'Bayern · R Bay 90 · Blatt 349'
        : v === 'bay356'
          ? 'Bayern · Sml Blatt 356 mit Bremserhaus'
          : v === 'bay358'
            ? 'Bayern · Sml Blatt 358 I'
            : v.startsWith('bay310')
              ? 'Bayern · Blatt 310 ' +
                (v === 'bay310' ? 'I · 1,10 m' : 'II · 1,35 m')
              : v.startsWith('sax15')
                ? 'Sachsen · 15 t · ' +
                  (v === 'sax15-grey' ? 'Grau' : 'Rotbraun')
                : v === 'a11'
                  ? 'A11 · Schienenwagen'
                  : 'II d 5 · ' +
                    (v === 'iid5-cab' ? 'mit Bremserhaus' : 'ohne Bremserhaus');
export const flatStorageKey = () =>
  ostbahnSetup()
    ? 'ironjunction.assetLab.' +
      ostbahnSetup() +
      (['bay309', 'sax316'].includes(ostbahnSetup() ?? '') ? '.v2' : '.v1')
    : platformSetup()
      ? 'ironjunction.assetLab.' + platformSetup() + '.v1'
      : bay310Setup()
        ? 'ironjunction.assetLab.bay310.v3'
        : sax15Setup()
          ? rmSetup()
            ? 'ironjunction.assetLab.saxrm.v1'
            : 'ironjunction.assetLab.sax15.v3'
          : 'ironjunction.assetLab.flatWagons.v1';
function ostbahnModes(v: FlatWagonVariant) {
  return {
    model: MODES.model,
    side: MODES.side,
    opposite: MODES.opposite,
    front: MODES.front,
    ...(/^(elgm|sax(316|322|349))/.test(v)
      ? { crates: 'Stückgut', potatoes: 'Kartoffeln', grain: 'Getreidesäcke' }
      : v.startsWith('sax484')
        ? { coke: 'Koks', coal: 'Kohle' }
        : { coal: 'Kohle' }),
    ...(v.startsWith('bay309')
      ? {
          gravel: 'Schotter',
          covered: 'Kohle mit Plane',
          gathered: 'Leer · Plane gerafft',
        }
      : {}),
  };
}
const modes = (v: FlatWagonVariant) =>
  /^(elgm|seg|sax316|sax322|sax416|sax349|sax447|sax484|bay313|bay309)/.test(v)
    ? ostbahnModes(v)
    : v.startsWith('bay310')
      ? {
          model: MODES.model,
          side: MODES.side,
          opposite: MODES.opposite,
          front: MODES.front,
          ...bay310Loads,
        }
      : v === 'bay351' ||
          v === 'bay349' ||
          v === 'bay356' ||
          v === 'bay358' ||
          v.startsWith('sax15')
        ? {
            model: MODES.model,
            side: MODES.side,
            opposite: MODES.opposite,
            boards: MODES.boards,
            logs: MODES.logs,
          }
        : {
            ...MODES,
            profiles: 'Stahlprofile',
            machines: 'Maschinen',
            vehicles: 'Lastkraftwagen',
            ...(v === 'a11' ? { rails: 'Schienen' } : {}),
          };
export function flatWagonsCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    [
      ...TYPES,
      ...Object.values(ostbahn).flat(),
      'bay351' as const,
      'bay349' as const,
      'bay356' as const,
      'bay358' as const,
      'bay310' as const,
      'bay310-high' as const,
      'sax15-rm12' as const,
      'sax15-rm18' as const,
      'sax15' as const,
      'sax15-grey' as const,
    ].flatMap((v) =>
      Object.entries(modes(v)).map(([mode, label]) => [
        'flat:' + v + ':' + mode,
        {
          label: flatWagonName(v) + ' · ' + label,
          prefix: 'F',
          category: 'vehicle',
          object: { type: 'flatWagon', variant: v + ':' + mode },
          vehicle: () => flatLabVehicle(v, mode),
        },
      ]),
    ),
  );
}
function flatLabVehicle(v: FlatWagonVariant, mode: string) {
  if (v.startsWith('elgm')) return elGmWagon(v === 'elgm-cab', mode);
  if (v.startsWith('sax15-rm')) return rmWagon(v === 'sax15-rm12', mode);
  if (v.startsWith('sax15'))
    return saxonWagon('lab-flat', mode, v === 'sax15-grey');
  if (v.startsWith('bay309')) return bay309Wagon(v === 'bay309-cab', mode);
  if (v.startsWith('sax416')) return sax416Wagon(v === 'sax416-cab', mode);
  if (v.startsWith('sax322')) return sax322Wagon(v === 'sax322-cab', mode);
  if (v === 'sax316gm98' || v === 'sax316gm00')
    return earlyGmWagon(v === 'sax316gm98', mode);
  if (v.startsWith('sax316gm')) return saxGmWagon(v.endsWith('-cab'), mode);
  if (v.startsWith('sax316')) return sax316Wagon(v === 'sax316-cab', mode);
  if (v.startsWith('sax349')) return sax349Wagon(v === 'sax349-cab', mode);
  if (v.startsWith('sax484')) return sax484Wagon(v === 'sax484-cab', mode);
  if (v.startsWith('sax447')) return sax447Wagon(v === 'sax447-cab', mode);
  if (v.startsWith('seg')) return kaiserstuhlWagon(v === 'seg-cab', mode);
  if (v.startsWith('bay313')) return bay313Wagon(v === 'bay313-cab', mode);
  if (v === 'bay351') return bay351Wagon(mode);
  if (v === 'bay349') return bay349Wagon(mode);
  if (v === 'bay356') return bay356Wagon(mode);
  if (v === 'bay358') return bay358Wagon(mode);
  if (v.startsWith('bay310')) return bay310Wagon(v === 'bay310-high', mode);
  return sampleFlatWagon(v);
}
function sampleFlatWagon(v: FlatWagonVariant) {
  const s = flatWagonSpec(v);
  return {
    ...wagonVehicle(
      wagonClasses.find(
        (c) => c.key === (s.rail ? 'sml' : s.cab ? 'smlprcab' : 'smlpr'),
      )!,
      {
        id: 'lab-flat',
        number: s.rail ? '34821' : '34711',
        owner: 'Baukasten',
      },
      { ...standardVariant, brakeCab: s.cab },
    ),
    model: FLAT_WAGON_VARIANTS[v].model,
    length: s.length,
  };
}
export function flatWagonsDefaults(): LabAsset[] {
  const platform = platformSetup();
  if (platform) return bayPlatformDefaults(platform);
  const sheet = ostbahnSetup();
  if (sheet) return ostbahnDefaults(sheet);
  if (bay310Setup()) return bay310Defaults();
  if (sax15Setup()) return saxonDefaults();
  const rows = ['model', 'side', 'opposite', 'front', 'rear', 'boards'];
  return TYPES.flatMap((v, column) =>
    rows.map((mode, row) => ({
      id: String.fromCharCode(65 + column) + String(row + 1).padStart(2, '0'),
      kind:
        'flat:' + v + ':' + (v === 'a11' && mode === 'boards' ? 'steel' : mode),
      x: (column - 1) * 19,
      y: -17 + row * 7,
      angle:
        mode === 'model' || mode === 'boards'
          ? Math.PI / 10
          : mode === 'opposite'
            ? Math.PI
            : mode === 'front'
              ? Math.PI / 2
              : mode === 'rear'
                ? -Math.PI / 2
                : 0,
    })),
  ).concat([{ id: 'REF', kind: 'interlocking', x: 0, y: 29, angle: 0 }]);
}
export const flatWagonsZoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 60) /
      (ostbahnSetup()
        ? 31
        : platformSetup()
          ? 29
          : bay310Setup()
            ? 24
            : sax15Setup()
              ? 26
              : 59),
    (document.querySelector('#viewport')!.clientHeight - 60) /
      (ostbahnSetup()
        ? 20
        : platformSetup()
          ? 24
          : bay310Setup()
            ? 17
            : sax15Setup()
              ? 25
              : 54),
  );
export function describeFlatWagons() {
  if (!flatWagonsSetup()) return;
  const platform = platformSetup();
  if (platform) return describePlatform(platform);
  if (ostbahnSetup()) return describeOstbahn(ostbahnSetup());
  if (bay310Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Bayern · Offene Güterwagen nach Blatt 310';
    document.querySelector('footer')!.textContent =
      'B1 und B3 · 310 I mit 1,10 m Bordwand · B2 · 310 II mit 1,35 m · 8,224 m über Puffer · 3,65 m Achsstand · REF Stellwerk';
    return;
  }
  if (rmSetup()) return describeRm();
  if (sax15Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Sachsen · Offener 15-t-Wagen mit Rungen';
    document.querySelector('footer')!.textContent =
      'Röll, Abb. 5 · 12 m über Puffer · 6 m Radstand · S1 Grau · S2 Rotbraun · S3 Rundholz · S4 Schnittholz · REF Stellwerk';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Sml · II d 5 mit/ohne Haus und Schienenwagen A11';
  document.querySelector('footer')!.textContent =
    'A: II d 5 ohne Haus · B: mit Haus · C: A11 ohne Handbremse. 01 Schrägansicht, 02/03 Seiten, 04/05 Stirnseiten, 06 beladen. II d 5: Maße 11,50/12,20 m und 6 m Achsstand vorläufig; A11: 14,40 m, 8 m Achsstand. REF: Stellwerk. Bauteile/Anker über Auswahl prüfen; Gemeinsame Modelle für Lab, Karte und Katalog.';
}

function bay310Defaults(): LabAsset[] {
  return [
    { id: 'B1', kind: 'flat:bay310:gravel', x: -4, y: -5, angle: 0.21 },
    {
      id: 'B2',
      kind: 'flat:bay310-high:coal',
      x: -4,
      y: 0,
      angle: Math.PI - 0.21,
    },
    { id: 'B3', kind: 'flat:bay310:side', x: -4, y: 5, angle: 0 },
    { id: 'REF', kind: 'interlocking', x: 6, y: 0, angle: 0 },
  ];
}
function bayPlatformDefaults(
  variant: 'bay351' | 'bay349' | 'bay356' | 'bay358',
): LabAsset[] {
  const prefix = 'flat:' + variant + ':';
  return [
    { id: 'P1', kind: prefix + 'model', x: -4, y: -8, angle: 0.16 },
    { id: 'P2', kind: prefix + 'side', x: -4, y: -2, angle: 0 },
    { id: 'P3', kind: prefix + 'logs', x: -4, y: 3, angle: Math.PI - 0.16 },
    { id: 'P4', kind: prefix + 'boards', x: -4, y: 8, angle: 0.16 },
    { id: 'REF', kind: 'interlocking', x: 7, y: 0, angle: 0 },
  ];
}

function describePlatform(variant: 'bay351' | 'bay349' | 'bay356' | 'bay358') {
  document.querySelector('.toolbar > span')!.textContent =
    flatWagonName(variant);
  document.querySelector('footer')!.textContent =
    {
      bay351:
        '1901–1907 · 12,20 m über Puffer · 6,50 m Achsstand · 14 Holzrungen',
      bay349: '1890 · 11,424 m über Puffer · 6 m Achsstand · 14 Holzrungen',
      bay356: '1892–1896 · 12,20 m über Puffer · 6,60 m Achsstand',
      bay358: '1890 · 11,224 m über Puffer · 2 × 3,50 m Achsstand · 15 t',
    }[variant] + ' · P1 leer · P2 Seitenansicht · P3 Rundholz · P4 Schnittholz';
}

function sheetModes(sheet: keyof typeof ostbahn, i: number) {
  if (sheet === 'elgm' || /^sax(early|gm|316|322|349)$/.test(sheet))
    return ['model', 'side', 'opposite'];
  return sheet === 'bay309'
    ? [i ? 'gathered' : 'model', 'side', i ? 'covered' : 'gravel']
    : ['model', 'side', sheet === 'sax484' ? 'coke' : 'coal'];
}
function ostbahnDefaults(sheet: keyof typeof ostbahn): LabAsset[] {
  return [
    ...ostbahn[sheet].flatMap((v, i) =>
      sheetModes(sheet, i).map((m, j) => ({
        id: (i ? 'B' : 'A') + (j + 1),
        kind: 'flat:' + v + ':' + m,
        x: ['elgm', 'saxearly', 'saxgm', 'sax316', 'sax416'].includes(sheet)
          ? -11 + i * 11
          : -9 + i * 10,
        y: (j - 1) * 6,
        angle: [0.24, 0, Math.PI - 0.24][j],
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 10, y: 0, angle: 0 },
  ];
}
