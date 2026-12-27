import { earlyKeys, earlyTypes, type EarlyKey } from '../shared/g12-family';
import { regions, liveries, type Region } from '../rendering/g12-liveries';
import { g12 } from '../shared/g12-geometry';
import { s1PreviewMotion } from './asset-lab-s1-preview';
import {
  earlyDrawing,
  createG12,
  regionalDrawings,
} from '../rendering/g12-drawing';
import { createS1 } from '../rendering/s1-drawing';
import {
  createS3,
  createS4,
  createS51,
  createS52,
} from '../rendering/s3-drawing';
import { s1Vehicle } from './s1-vehicle';
import { s3Vehicle, s4Vehicle, s51Vehicle, s52Vehicle } from './s3-vehicle';
import { Container } from '../rendering/scene';
import { updateG3Animation } from '../rendering/g3-animation';
import { createG10l } from '../rendering/g10l-drawing';
import type { G3Variant } from '../rendering/g3-model';
import type { G3Motion } from '../rendering/g3-motion';
import { G10L } from '../shared/g10l-geometry';
import { earlyVehicle, g10lVehicle, g12Vehicle } from './g10l-vehicle';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { definition } from './asset-lab-catalogue';
import type { Definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';

function g12Page() {
  const key =
    typeof location === 'undefined'
      ? null
      : new URLSearchParams(location.search).get('setup');
  return key === 'g121-vergleich' ||
    key === 'g12' ||
    key === 'g12-vergleich' ||
    regions.some((r) => key === 'g12-' + r)
    ? key
    : null;
}
export const labEarly = (asset: LabAsset) =>
  earlyKeys.find(
    (k) => asset.kind === 'loco:' + k || asset.kind.startsWith(k + '-model:'),
  );
export const labRegion = (asset: LabAsset) =>
  regions.find(
    (r) =>
      asset.kind === 'loco:g12-' + r ||
      asset.kind.startsWith('g12-' + r + '-model:'),
  );
export const g12Setup = () => !!g12Page();
export const isLabG12 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 'g12';
export const s1Setup = () =>
  s52Setup() ||
  s51Setup() ||
  s4Setup() ||
  s3Setup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 's1');
export const g10lSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'g10l';

export const g10lZoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 50) /
      (g12Page() === 'g12-vergleich' ? 80 : 50),
    (document.querySelector('#viewport')!.clientHeight - 45) / 34,
  );

const VARIANTS: Record<G3Variant, string> = {
  model: 'Kartenansicht',
  side: 'Seitenansicht',
  front: 'Frontansicht',
  rear: 'Rückansicht',
  engine: 'Lok einzeln',
  tender: 'Tender 3 T 16,5',
  chassis: 'Fahrwerk',
};

const s52Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 's52';
const s51Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 's51';
const s4Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 's4';
const s3Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 's3';
const families = {
  s3: { name: 'S 3', tender: '3 T 15', vehicle: s3Vehicle },
  s52: { name: 'S 5.2', tender: '2’2’ T 16', vehicle: s52Vehicle },
  s51: { name: 'S 5.1', tender: '4 T 16', vehicle: s51Vehicle },
  s4: { name: 'S 4', tender: '2’2’ T 16', vehicle: s4Vehicle },
  s1: { name: 'S 1', tender: '3 T 12', vehicle: s1Vehicle },
  g10l: { name: 'G 10', tender: '3 T 16,5', vehicle: g10lVehicle },
  g12: { name: 'G 12', tender: '3 T 20', vehicle: g12Vehicle },
};
export function g10lCatalogue(
  type: keyof typeof families = 'g10l',
  region?: Region,
  early?: EarlyKey,
): Record<string, Definition> {
  const family = families[type],
    draft = early && earlyTypes[early];
  const tender =
    draft?.tender ?? (region === 'sachsen' ? 'sä 3 T 21' : family.tender);
  const name =
    draft?.model ?? (region ? 'G 12 · ' + liveries[region].label : family.name);
  const regular = region ? () => g12Vehicle(region) : family.vehicle;
  const key = early ?? (region ? 'g12-' + region : type);
  return Object.fromEntries(
    Object.entries(VARIANTS).map(([variant, label]) => [
      key + '-model:' + variant,
      {
        label:
          name +
          ' · Baukasten · ' +
          (variant === 'tender' ? 'Tender ' + tender : label),
        prefix: type.toUpperCase() + '-',
        category: 'vehicle',
        object: { type, variant },
        vehicle: early ? () => earlyVehicle(early) : regular,
      },
    ]),
  );
}

export const tenderLabKey = () =>
  g12Setup()
    ? 'ironjunction.assetLab.' + g12Page() + '.v1'
    : s1Setup()
      ? 'ironjunction.assetLab.' + tenderPrefix() + '.v1'
      : g10lSetup()
        ? 'ironjunction.assetLab.g10l.v2'
        : null;
function comparison(early = false): LabAsset[] {
  return (
    early ? earlyKeys : ['g12', ...regions.map((r) => 'g12-' + r)]
  ).flatMap((key, i) =>
    [0, Math.PI, 0].map((angle, j) => ({
      id: 'ABS'[j] + '0' + (i + 1),
      kind: key + '-model:' + (j === 2 ? 'side' : 'model'),
      x: early ? 23 * i - 11.5 : 20 * i - 30,
      y: 12 * j - 11,
      angle,
    })),
  );
}
function tenderPrefix() {
  return (
    g12Page() ??
    (s52Setup()
      ? 's52'
      : s51Setup()
        ? 's51'
        : s4Setup()
          ? 's4'
          : s3Setup()
            ? 's3'
            : s1Setup()
              ? 's1'
              : 'g10l')
  );
}
export function g10lDefaults(): LabAsset[] {
  const prefix = tenderPrefix();
  if (prefix === 'g121-vergleich') return comparison(true);
  if (prefix === 'g12-vergleich') return comparison();
  const asset = (
    id: string,
    variant: G3Variant,
    x: number,
    y: number,
    angle = 0,
  ): LabAsset => ({
    id,
    kind: prefix + '-model:' + variant,
    x,
    y,
    angle,
  });
  return [
    asset('A01', 'model', -12, -11, Math.PI / 9),
    asset('A02', 'side', 12, -11),
    asset('B01', 'model', -12, 0, (Math.PI * 10) / 9),
    asset('B02', 'side', 12, 0, Math.PI),
    asset('E01', 'engine', -15, 11),
    asset('T01', 'tender', -2, 11, Math.PI / 6),
    asset('F01', 'front', 7, 11, Math.PI / 2),
    asset('R01', 'rear', 12, 11, -Math.PI / 2),
    asset('P01', 'chassis', 0, 17),
    { id: 'S01', kind: 'interlocking', x: 19, y: 11, angle: 0 },
  ];
}

export const isLabS1 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 's1';
export const isLabS52 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 's52';
export const isLabS51 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 's51';
export const isLabS4 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 's4';
export const isLabS3 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 's3';

function trackHalfLength(variant: G3Variant) {
  if (variant === 'front' || variant === 'rear') return 2;
  return variant === 'tender' ? 3.6 : variant === 'engine' ? 6.6 : 10;
}
function labDrawing(asset: LabAsset) {
  const region = labRegion(asset),
    early = labEarly(asset);
  if (early) return earlyDrawing(early);
  if (region) return regionalDrawings[region];
  if (isLabG12(asset)) return createG12;
  if (isLabS52(asset)) return createS52;
  if (isLabS51(asset)) return createS51;
  if (isLabS4(asset)) return createS4;
  if (isLabS3(asset)) return createS3;
  return isLabS1(asset) ? createS1 : createG10l;
}
export function drawLabG10l(view: LabView, asset: LabAsset, state: LabState) {
  if (restoreNature(view, asset)) return animate(view, asset, state);
  const { variant, side, angle } = labG10lView(asset);
  const object = new Container({ label: `vehicle:${asset.kind}:draft` });
  const early = labEarly(asset);
  object.addChild(
    comparisonTrack(angle, side, trackHalfLength(variant) + (early ? 1.4 : 0)),
    labDrawing(asset)(
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      variant,
    ),
  );
  object.position.set(asset.x, asset.y);
  object.boundsArea = object.getLocalBounds().rectangle.clone();
  view.cars.addChild(object);
  view.hits.set(asset.id, object);
  retainNature(view, asset, object);
  animate(view, asset, state);
}

export function labG10lView(asset: LabAsset) {
  const variant = definition(asset.kind).object!.variant as G3Variant;
  const side = ['side', 'front', 'rear', 'engine', 'chassis'].includes(variant);
  const flat = side && !['front', 'rear'].includes(variant);
  const angle = !flat ? asset.angle : Math.cos(asset.angle) < 0 ? Math.PI : 0;
  return { variant, side, angle };
}

function animate(view: LabView, asset: LabAsset, state: LabState) {
  updateG3Animation(
    view.hits.get(asset.id)!.children[1] as Container,
    g10lPreviewMotion(asset, state),
  );
}

export function g10lPreviewSpec(
  type: 'g10l' | 'g12' | 's3' | 's4' | 's51' | 's52' = 'g10l',
): PreviewSpec {
  return {
    kind: 'vehicle',
    title: families[type].name + ': Fahrwerk',
    duration: 8,
    states: [
      { value: 'halt', label: 'Stillstand' },
      { value: 'rolling', label: 'Fahrwerk vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Fahrwerk rückwärts · 6 km/h' },
      { value: 'half', label: 'Sanddeckel öffnen' },
      { value: 'straight', label: 'Sanddeckel schließen' },
      { value: 'doorOpen', label: 'Wasserdeckel öffnen' },
      { value: 'doorClosed', label: 'Wasserdeckel schließen' },
    ],
  };
}

export function g10lPreviewMotion(asset: LabAsset, state: LabState): G3Motion {
  if (isLabS1(asset)) return s1PreviewMotion(asset, state);
  const p = objectPreview(state, asset),
    time = Math.floor((p.elapsed ?? 0) * 24) / 24,
    t = Math.max(0, Math.min(1, time / 2.5)),
    eased = t * t * (3 - 2 * t);
  return {
    rotation: ['rolling', 'reverseRolling'].includes(p.value)
      ? ((p.value === 'rolling' ? -1 : 1) * time * (6 / 3.6)) /
        (isLabS52(asset) || isLabS51(asset) || isLabS4(asset) || isLabS3(asset)
          ? 0.99
          : isLabG12(asset)
            ? g12.radius
            : G10L.radius)
      : 0,
    sand: p.value === 'half' ? eased : p.value === 'straight' ? 1 - eased : 0,
    water:
      p.value === 'doorOpen' ? eased : p.value === 'doorClosed' ? 1 - eased : 0,
  };
}

function describeG12() {
  const page = g12Page();
  const region = regions.find((r) => page === 'g12-' + r);
  const title = document.querySelector('.toolbar > span')!;
  if (page === 'g121-vergleich') {
    title.textContent = 'G 12.1 · 5551 und XIII H · 1165 (1917)';
    document.querySelector('footer')!.textContent =
      'A/B · beide Seiten   S · Seitenansicht   ·   pr 2′2′ T 21,5 und sä 2′2′ T 21';
    return;
  }
  if (page === 'g12-vergleich') {
    title.textContent =
      'G 12 · Preußen 5593 · ' +
      regions.map((r) => liveries[r].label).join(' · ');
    document.querySelector('footer')!.textContent =
      'A · Lokführerseite   B · Gegenseite   S · Seitenansicht   ·   3 T 20 · Sachsen mit sä 3 T 21 (Maße angenähert)';
    return;
  }
  title.textContent =
    region === 'sachsen'
      ? 'XIII H · Sachsen 1185 · sä 3 T 21 · 18,795 m (Annahme)'
      : 'G 12 · ' +
        (region ? liveries[region].label : 'Magdeburg 5593') +
        ' · ' +
        (region === 'baden' ? '18,475' : '18,495') +
        ' m · 1′E h3 + 3 T 20';
  document.querySelector('footer')!.textContent =
    'A01/B01 · Karte   A02/B02 · Seiten   E01 · Lok   T01 · Tender   F01/R01 · Front und Heck   P01 · Fahrwerk   S01 · Stellwerk';
  return;
}
export function describeG10l() {
  if (s1Setup()) {
    document.querySelector('.toolbar > span')!.textContent = s52Setup()
      ? 'S 5.2 · Halle 502 · 2′B n2v + 2′2′ T 16'
      : s51Setup()
        ? 'S 5.1 · Hannover 505 · von Borries · 2′B n4v'
        : s4Setup()
          ? 'S 4 · Erfurt 52 · Serienausführung · 2′B h2'
          : s3Setup()
            ? 'S 3 · Frankfurt 233 · 2′B n2v + 3 T 15 · Fotomaß ca. 16,3 m'
            : 'S 1 · Normalbauart · 14,892 m · 1B n2 + 3 T 12';
    document.querySelector('footer')!.textContent =
      'A01/B01 · Karte   A02/B02 · Seiten   E01 · Lok   T01 · Tender   F01/R01 · Front und Heck   P01 · Fahrwerk   S01 · Stellwerk';
    return;
  }
  if (g12Setup()) return describeG12();
  if (!g10lSetup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    `G 10 · Baukasten · ${G10L.length.toLocaleString('de-DE')} m · E h2 + 3 T 16,5`;
  document.querySelector('footer')!.textContent =
    'A01/B01: beide schrägen Ansichten · A02/B02: beide Seiten · E01: Lok · T01: Tender · F01/R01: Front/Heck · P01: Fahrwerk · S01: Stellwerk. Alle fünf Achsen sind gekuppelt.';
}

export function isTenderPreview(
  k: unknown,
): k is NonNullable<Parameters<typeof g10lPreviewSpec>[0]> {
  return (
    typeof k === 'string' &&
    ['g10l', 'g12', 's3', 's4', 's51', 's52'].includes(k)
  );
}
