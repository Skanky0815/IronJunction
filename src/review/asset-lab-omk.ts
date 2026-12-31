import { saxA1Wagon } from './saxon-a1';
const saxA1Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxa1';
import {
  marksSetup,
  markCatalogue,
  markDefaults,
  markZoom,
  showMarkStudy,
  labMark,
} from './asset-lab-wagon-marks';
import { marks } from '../rendering/lettering/ownership/marks';
import { omkCurveSetup, omkCurveDefaults } from './asset-lab-omk-curve';
import { wagonDepthSetup, wagonDepthDefaults } from './asset-lab-wagon-depth';
import { depthCatalogue } from './asset-lab-wagon-depth';
import { OMK, OMK_VARIANTS, omkHasCab } from '../rendering/omk-geometry';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const omkSetup = () =>
  typeof location !== 'undefined' &&
  [
    'saxa1',
    'wagenzeichen',
    'omk',
    'omk-side',
    'wagen-tiefe',
    'omk-kurve20',
  ].includes(new URLSearchParams(location.search).get('setup') ?? '');
export const omkSideSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'omk-side';
export const omkZoom = () =>
  marksSetup()
    ? markZoom()
    : omkCurveSetup()
      ? Math.max(
          1,
          (document.querySelector('#viewport')!.clientWidth - 40) / 180,
        )
      : Math.min(
          42,
          Math.max(
            12,
            Math.min(
              (document.querySelector('#viewport')!.clientWidth - 40) /
                (wagonDepthSetup() ? 42 : 28),
              (document.querySelector('#viewport')!.clientHeight - 60) / 40,
            ),
          ),
        );
export function omkCatalogue(): Record<string, Definition> {
  const entries = depthCatalogue(
    Object.fromEntries(
      Object.entries(OMK_VARIANTS).flatMap(([variant, label]) =>
        [false, true].map((side) => [
          `${side ? 'omk-side' : 'omk-model'}:${variant}`,
          {
            label: `Omk · Entwurf · ${side ? 'Seitenansicht · ' : ''}${label}`,
            prefix: side ? 'OS' : 'OM',
            category: 'vehicle',
            object: { type: 'omk', variant },
            vehicle: () => prototypeVehicle(omkHasCab(variant)),
          },
        ]),
      ),
    ),
  );
  return {
    ...saxonEntries(entries),
    ...entries,
    ...markCatalogue(entries['omk-side:platform']),
  };
}
export function omkStorageKey() {
  if (saxA1Setup()) return 'ironjunction.assetLab.saxa1.v1';
  return marksSetup()
    ? 'ironjunction.assetLab.wagonMarks.v1'
    : `ironjunction.assetLab.omk${omkSideSetup() ? 'Side' : ''}.v1`;
}
function prototypeVehicle(cab: boolean) {
  const c = wagonClasses.find((c) => c.key === 'omk')!;
  return {
    ...wagonVehicle(
      c,
      {
        id: 'lab-omk-model',
        number: 'Omk Cöln 82208',
        owner: 'Grafikvorschau',
      },
      { brakeCab: cab, livery: 'standard', weathering: 0 },
    ),
    length: OMK.length,
  };
}
export function omkDefaults(): LabAsset[] {
  if (marksSetup()) return markDefaults();
  if (omkCurveSetup()) return omkCurveDefaults();
  if (wagonDepthSetup()) return wagonDepthDefaults();
  const side = omkSideSetup(),
    prefix = saxA1Setup() ? 'saxa1' : side ? 'omk-side' : 'omk-model',
    angle = side ? 0 : Math.PI / 9;
  const rows = [
    ['cab', 'platform'],
    ['cabOpen', 'platformOpen'],
    ['cabCoal', 'platformBeets'],
    ['cabGravel', 'platformGravel'],
  ];
  const assets = rows.flatMap((row, i) =>
    row.map((variant, j) => ({
      id: `${j === 0 ? 'A' : 'B'}0${i + 1}`,
      kind: `${prefix}:${variant}`,
      x: j ? 7 : -7,
      y: -12 + i * 8,
      angle,
    })),
  );
  if (!side)
    assets.push(
      { id: 'G01', kind: 'g10-model:closed', x: -7, y: 20, angle },
      { id: 'S01', kind: 'interlocking', x: 7, y: 20, angle: 0 },
    );
  return assets;
}
export function describeOmkReview() {
  if (!omkSetup()) return;
  if (saxA1Setup()) return describeA1();
  if (marksSetup()) return showMarkStudy();
  if (omkCurveSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      '20 Omk · Gerade in den Bogen · 8,80 m je Wagen';
    document.querySelector('footer')!.textContent =
      'W01–W20: Bremserhaus/offene Bühne · leer, Kohle, Schotter, Rüben und Rundholz · beide Ausrichtungen. Gleisbogen des Sägewerkanschlusses. Mausrad zum Zoomen, Ziehen zum Verschieben. Nur Grafikprüfung, kein Spielstand.';
    return;
  }
  if (wagonDepthSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'A Baukasten · B Tiefe 85 % · C alte Bildgrafik';
    document.querySelector('footer')!.textContent =
      'A bisheriger Baukasten · B geringere Aufbautiefe · C alte Bildgrafik (O- und G-Wagen). Gleicher metrischer Maßstab, horizontal wie im Spiel. Alte Bilder zeigen ihre damalige Bauform. Nur Lab-Probe.';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Omk · Holzbauart · 4,00 m Achsstand · gemeinsame Bremserbühne · Maßentwurf';
  document.querySelector('footer')!.textContent =
    'A: mit Bremserhaus · B: offene Bühne mit Handbremse, Aufstieg und Geländer. 01 leer · 02 Türen offen · 03 Kohle/Rüben · 04 Schotter. 8,80 m LüP als Arbeitsmaß; Bauartdetails noch im Abgleich. Nur Lab, kein Spielstand. G01/S01: G10 und Stellwerk als Stilreferenzen.';
}

export function omkCaption(asset: LabAsset) {
  const mark = labMark(asset.kind);
  if (mark) return asset.id + ' · ' + marks[mark].name;
  if (wagonDepthSetup())
    return `${asset.id} · ${asset.kind.startsWith('g10') ? 'G10' : 'Omk'} · ${asset.kind.endsWith(':slim') ? 'Tiefe 85 %' : 'Original'}`;
  if (asset.id === 'G01') return 'G01 · G10 – Größenvergleich';
  if (asset.id === 'S01') return 'S01 · Stellwerk – Stilreferenz';
  const variant = asset.kind.split(':')[1] ?? '';
  const name = omkHasCab(variant) ? 'Haus' : 'offene Bühne';
  const state = variant.endsWith('Open')
    ? 'Türen offen'
    : variant.endsWith('Coal')
      ? 'Kohle'
      : variant.endsWith('Beets')
        ? 'Rüben'
        : variant.endsWith('Gravel')
          ? 'Schotter'
          : variant.endsWith('Frame')
            ? 'Rahmen'
            : 'leer';
  return `${asset.id} · ${name} · ${state}`;
}

function saxonEntries(entries: Record<string, Definition>) {
  return Object.fromEntries(
    Object.entries(OMK_VARIANTS).map(([variant, label]) => [
      'saxa1:' + variant,
      {
        ...entries['omk-model:' + variant],
        label: 'Sachsen · A1 · ' + label,
        vehicle: () => saxA1Wagon(omkHasCab(variant)),
      },
    ]),
  );
}

function describeA1() {
  document.querySelector('.toolbar > span')!.textContent =
    'Sachsen · Omk A1 · 47771 und 47772';
  document.querySelector('footer')!.textContent =
    'A · 47771 mit Bremserhaus · B · 47772 mit offener Bühne · 01 leer · 02 Türen offen · 03 Kohle und Rüben · 04 Schotter';
}
