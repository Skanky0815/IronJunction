import type { LabAsset } from './asset-lab-state';

const NAMES = {
  g10: 'G10',
  omk: 'Omk',
  ommk: 'Ommk',
  otmmk: 'Otmmk',
  sml: 'Sml',
  pwg: 'Pwg · Dienstabteil',
  hh: 'HH · Drehschemelpaar',
};
export const brakeCabSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'brake-cabs';
export const brakeCabLabels = Object.fromEntries(
  [
    ...Object.entries(NAMES),
    ['sml-shelter', 'Sml · offener Unterstand'],
  ].flatMap(([kind, name]) => [
    [`brake-cab-${kind}`, `Bremserhaus · ${name} · Lok rechts →`],
    [
      `brake-cab-${kind}-cutaway`,
      `Bremserhaus · ${name} · Lok rechts → · Dacheinblick`,
    ],
    [`brake-cab-${kind}-loco-left`, `Bremserhaus · ${name} · ← Lok links`],
    [
      `brake-cab-${kind}-loco-left-cutaway`,
      `Bremserhaus · ${name} · ← Lok links · Dacheinblick`,
    ],
  ]),
);

export function brakeCabDefaults(): LabAsset[] {
  if (brakeShelterSetup()) return brakeShelterDefaults();
  if (brakeCabComparison()) return brakeCabPair();
  const kind = brakeCabDetail();
  const suffix = brakeCabCutaway() ? '-cutaway' : '';
  if (kind)
    return [
      {
        id: 'BH1',
        kind: `personnel:brake-cab-${kind}${suffix}`,
        x: 0,
        y: 0,
        angle: 0.3,
      },
      { id: 'S01', kind: 'interlocking', x: -9, y: 6, angle: 0 },
    ];
  return [
    ...Object.keys(NAMES).map((kind, i) => ({
      id: `BH${i + 1}`,
      kind: `personnel:brake-cab-${kind}${suffix}`,
      x: (i % 3) * 15 - 15,
      y: Math.floor(i / 3) * 10 - 5,
      angle: 0.3,
    })),
    { id: 'S01', kind: 'interlocking', x: 0, y: 16, angle: 0 },
  ];
}

export function describeBrakeCabs() {
  document.querySelector('.toolbar > span')!.textContent = brakeShelterSetup()
    ? 'Offener Unterstand · Sml · Vergleich mit geschlossenem Haus'
    : 'Bremserhäuser · G10, Omk, Ommk, Otmmk, Sml, Pwg und HH';
  document.querySelector('footer')!.textContent =
    (brakeShelterSetup()
      ? 'Sml mit vollständigem Bremser, Sitz und Bremskurbel. Ohne Einzelbauart: links geschlossenes Haus, rechts offener Unterstand. Dieselbe Unterstands-Baugruppe ist für den späteren kleinen Stahl-Om vorgesehen. '
      : '') +
    (brakeCabComparison()
      ? 'Oben Lok links, unten Lok rechts. Die Wagen bleiben gleich ausgerichtet; die T3 zeigt jeweils die Lokseite. '
      : '') +
    'Kopf und Oberkörper blicken zur Lok, die Hände bleiben an der Bremse. Im Katalog gibt es beide Blickrichtungen mit und ohne Dacheinblick für alle Bauarten. S01 dient als Maßstabs- und Materialreferenz.';
}

export function brakeCabDetail() {
  if (typeof location === 'undefined') return undefined;
  const kind = new URLSearchParams(location.search).get('bauart');
  return kind && Object.hasOwn(NAMES, kind) ? kind : undefined;
}

export const brakeCabCutaway = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('einblick') === '1';

export const brakeCabStorageKey = () =>
  `ironjunction.assetLab.brakeCabs.v3.${brakeShelterSetup() ? 'sml-shelter' : brakeCabComparison() ? 'pair' : 'single'}.${brakeCabDetail() ?? 'all'}.${brakeCabCutaway() ? 'open' : 'closed'}`;

export const brakeShelterSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('bauform') === 'unterstand';

function brakeShelterDefaults(): LabAsset[] {
  const detail = brakeCabDetail();
  if (detail === 'sml') return shelterDetail(detail);
  return [
    ...['sml'].flatMap((kind) =>
      [false, true].map((shelter) => ({
        id: `${kind}-${shelter ? 'offen' : 'haus'}`,
        kind: `personnel:brake-cab-${kind}${shelter ? '-shelter' : ''}${brakeCabCutaway() ? '-cutaway' : ''}`,
        x: shelter ? 8 : -8,
        y: -2,
        angle: Math.PI + 0.3,
      })),
    ),
    { id: 'S01', kind: 'interlocking', x: 0, y: 13, angle: 0 },
  ];
}

function shelterDetail(kind: 'sml'): LabAsset[] {
  return [
    {
      id: 'U01',
      kind: `personnel:brake-cab-${kind}-shelter${brakeCabCutaway() ? '-cutaway' : ''}`,
      x: 0,
      y: 0,
      angle: Math.PI + 0.3,
    },
    { id: 'S01', kind: 'interlocking', x: -9, y: 6, angle: 0 },
  ];
}

export const brakeCabComparison = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('blick') === 'vergleich';

function brakeCabPair(): LabAsset[] {
  const kind = brakeCabDetail() ?? 'g10';
  const suffix = brakeCabCutaway() ? '-cutaway' : '';
  const locomotiveX = kind === 'hh' ? 17 : 12;
  return [
    ...[-1, 1].map((side) => ({
      id: side < 0 ? 'BL' : 'BR',
      kind: `personnel:brake-cab-${kind}${side < 0 ? '-loco-left' : ''}${suffix}`,
      x: 0,
      y: side * 4,
      angle: 0,
    })),
    {
      id: 'LokL',
      kind: 'personnel:t3',
      x: -locomotiveX,
      y: -4,
      angle: Math.PI,
    },
    { id: 'LokR', kind: 'personnel:t3', x: locomotiveX, y: 4, angle: 0 },
    { id: 'S01', kind: 'interlocking', x: -12, y: 10, angle: 0 },
  ];
}
