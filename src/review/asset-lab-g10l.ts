import {
  expressStates,
  expressRadius,
  describeExpress,
  trackHalfLength,
  VARIANTS,
} from './express-titles';
import {
  passengerLiveries,
  type PassengerKey,
} from '../rendering/p42-liveries';
import { earlyKeys, earlyTypes, type EarlyKey } from '../shared/g12-family';
import { regions, liveries, type Region } from '../rendering/g12-liveries';
import { g12 } from '../shared/g12-geometry';
import { s1PreviewMotion } from './asset-lab-s1-preview';
import {
  earlyDrawing,
  createG12,
  regionalDrawings,
} from '../rendering/g12-drawing';
import * as single from '../rendering/s1-drawing';
import * as express from '../rendering/s3-drawing';
import { s1Vehicle } from './s1-vehicle';
import {
  s3Vehicle,
  s4Vehicle,
  s51Vehicle,
  regionalPassenger,
  p42Vehicle,
  p31Vehicle,
  p2Vehicle,
  p32Vehicle,
  viiiv1Vehicle,
  xiih2Vehicle,
  p41Vehicle,
  p41oVehicle,
  s52oVehicle,
  s3oVehicle,
  s3ElVehicle,
  s4ElVehicle,
  s52Vehicle,
  s6Vehicle,
  s10Vehicle,
  s101Vehicle,
} from './s3-vehicle';
import { Container } from '../rendering/scene';
import { updateG3Animation } from '../rendering/g3-animation';
import { createG10l } from '../rendering/g10l-drawing';
import type { G3Variant } from '../rendering/g3-model';
import type { G3Motion } from '../rendering/g3-motion';
import { G10L } from '../shared/g10l-geometry';
import { earlyVehicle, g10lVehicle, g12Vehicle } from './g10l-vehicle';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { definition, type Definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
function setupKey() {
  return new URLSearchParams(globalThis.location?.search).get('setup');
}
function g12Page() {
  const key = setupKey();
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
function expressPage() {
  const k = setupKey();
  const keys = Object.keys(families).filter((key) => /^[spxv]/.test(key));
  return k &&
    (Object.hasOwn(passengerLiveries, k) ||
      keys.includes(k) ||
      k === 's10-vergleich')
    ? k
    : null;
}
export const s1Setup = () => !!expressPage();
export const g10lSetup = () => setupKey() === 'g10l';
export function g10lZoom() {
  const { clientWidth: w, clientHeight: h } =
    document.querySelector('#viewport')!;
  if (expressPage() === 's10-vergleich')
    return Math.min((w - 48) / 22, (h - 30) / 12.6);
  const width = g12Page() === 'g12-vergleich' ? 80 : 50;
  return Math.min((w - 50) / width, (h - 45) / 34);
}
const families = {
  s4el: { name: 'E.L. · S 4', tender: '3 T 15', vehicle: s4ElVehicle },
  s3el: { name: 'E.L. · S 3', tender: '3 T 15', vehicle: s3ElVehicle },
  s3: { name: 'S 3', tender: '3 T 15', vehicle: s3Vehicle },
  s6: { name: 'S 6', tender: '2’2’ T 21,5', vehicle: s6Vehicle },
  s10: { name: 'S 10', tender: '2’2’ T 31,5', vehicle: s10Vehicle },
  s101: { name: 'S 10.1', tender: '2’2’ T 31,5', vehicle: s101Vehicle },
  p42: { name: 'P 4.2', tender: '2’2’ T 16', vehicle: p42Vehicle },
  p2: { name: 'P 2', tender: '3 T 10,5', vehicle: p2Vehicle },
  p32: { name: 'P 3.2', tender: '3 T 10,5', vehicle: p32Vehicle },
  p31: { name: 'P 3.1', tender: '3 T 12', vehicle: p31Vehicle },
  viiiv1: { name: 'VIII V1', tender: 'sä 3 T15', vehicle: viiiv1Vehicle },
  xiih2: { name: 'XII H2', tender: 'sä 2′2′ T16', vehicle: xiih2Vehicle },
  p41: { name: 'P 4.1', tender: '3 T 15', vehicle: p41Vehicle },
  p41o: { name: 'Oldenburg · P 4.1', tender: '3 T 12', vehicle: p41oVehicle },
  s52o: {
    name: 'Oldenburg · S 5.2',
    tender: '2’2’ T 20',
    vehicle: s52oVehicle,
  },
  s3o: { name: 'Oldenburg · S 3', tender: '2’2’ T 20', vehicle: s3oVehicle },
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
  passenger?: PassengerKey,
): Record<string, Definition> {
  const family = families[type],
    draft = early && earlyTypes[early];
  const tender =
    passenger === 'p42o'
      ? '2’2’ T 20'
      : (draft?.tender ?? (region === 'sachsen' ? 'sä 3 T 21' : family.tender));
  const name = passenger
    ? passengerLiveries[passenger].title
    : (draft?.model ??
      (region ? 'G 12 · ' + liveries[region].label : family.name));
  const regular = passenger
    ? () => regionalPassenger(passenger)
    : region
      ? () => g12Vehicle(region)
      : family.vehicle;
  const key = passenger ?? early ?? (region ? 'g12-' + region : type);
  const vehicle = early ? () => earlyVehicle(early) : regular;
  const familyType = type === 's3el' || type === 's4el' ? 's3' : type;
  return tenderCatalogue(familyType, key, name, tender, vehicle);
}
function tenderCatalogue(
  type: Exclude<keyof typeof families, 's3el' | 's4el'>,
  key: string,
  name: string,
  tender: string,
  vehicle: Definition['vehicle'],
): Record<string, Definition> {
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
        vehicle,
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
  return g12Page() ?? expressPage() ?? 'g10l';
}
export function g10lDefaults(): LabAsset[] {
  const prefix = tenderPrefix();
  if (prefix === 's10-vergleich')
    return [
      { id: 'A02', kind: 's10-model:side', x: 0, y: -1, angle: 0 },
      { id: 'B02', kind: 's101-model:side', x: 0, y: 5.25, angle: Math.PI },
    ];
  if (prefix === 'g121-vergleich') return comparison(true);
  if (prefix === 'g12-vergleich') return comparison();
  return defaultViews(prefix);
}
function defaultViews(prefix: string) {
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
export const isLabS6 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 's6';
export const isLabP42 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 'p42';
export const isLabS3O = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 's3o';
export const isLabS52 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 's52';
export const isLabS51 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 's51';
export const isLabS4 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 's4';
export const isLabS3 = (asset: LabAsset) =>
  definition(asset.kind).object?.type === 's3';
function labDrawing(asset: LabAsset) {
  const region = labRegion(asset),
    early = labEarly(asset);
  if (early) return earlyDrawing(early);
  if (region) return regionalDrawings[region];
  if (isLabG12(asset)) return createG12;
  if (definition(asset.kind).object?.type === 'p2') return single.createP2;
  if (definition(asset.kind).object?.type === 'p32') return single.createP32;
  if (definition(asset.kind).object?.type === 'p31') return single.createP31;
  if (isLabS6(asset)) return express.createS6;
  if (asset.kind.startsWith('s10-model:')) return express.createS10;
  if (asset.kind.startsWith('s101-model:')) return express.createS101;
  if (asset.kind.startsWith('viiiv1-model:')) return express.createVIIIV1;
  if (asset.kind.startsWith('xiih2-model:')) return express.createXIIH2;
  if (asset.kind.startsWith('p41-model:')) return express.createP41;
  if (isLabP42(asset)) return express.regionalP42(asset.kind.split('-')[0]);
  if (asset.kind.startsWith('p41o-model:')) return express.createP41O;
  if (asset.kind.startsWith('s52o-model:')) return express.createS52O;
  if (isLabS3O(asset)) return express.createS3O;
  if (isLabS52(asset)) return express.createS52;
  if (isLabS51(asset)) return express.createS51;
  if (isLabS4(asset)) return express.createS4;
  if (asset.kind === 'loco:s3el' || asset.kind.startsWith('s3el-model:'))
    return express.createS3El;
  if (asset.kind === 'loco:s4el' || asset.kind.startsWith('s4el-model:'))
    return express.createS4El;
  if (isLabS3(asset)) return express.createS3;
  return isLabS1(asset) ? single.createS1 : createG10l;
}
export function drawLabG10l(view: LabView, asset: LabAsset, state: LabState) {
  if (restoreNature(view, asset)) return animate(view, asset, state);
  const { variant, side, angle } = labG10lView(asset);
  const object = new Container({ label: `vehicle:${asset.kind}:draft` });
  const early = labEarly(asset);
  object.addChild(
    comparisonTrack(
      angle,
      side,
      trackHalfLength(variant) +
        (early || asset.kind.startsWith('s10') ? 1.4 : 0),
    ),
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
  type: keyof typeof families = 'g10l',
): PreviewSpec {
  return {
    kind: 'vehicle',
    title: families[type].name + ': Fahrwerk',
    duration: 8,
    states: expressStates(),
  };
}
function labRadius(asset: LabAsset) {
  return expressRadius(
    definition(asset.kind).object?.type,
    isLabG12(asset) ? g12.radius : G10L.radius,
  );
}
export function g10lPreviewMotion(asset: LabAsset, state: LabState): G3Motion {
  if (isLabS1(asset)) return s1PreviewMotion(asset, state);
  const p = objectPreview(state, asset),
    time = Math.floor((p.elapsed ?? 0) * 24) / 24,
    t = Math.max(0, Math.min(1, time / 2.5)),
    eased = t * t * (3 - 2 * t);
  return {
    rotation: ['rolling', 'reverseRolling'].includes(p.value)
      ? ((p.value === 'rolling' ? -1 : 1) * time * (6 / 3.6)) / labRadius(asset)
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
  const name = expressPage();
  if (name) return describeExpress(name);
  if (g12Setup()) return describeG12();
  if (!g10lSetup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    `G 10 · Baukasten · ${G10L.length.toLocaleString('de-DE')} m · E h2 + 3 T 16,5`;
  document.querySelector('footer')!.textContent =
    'A01/B01: beide schrägen Ansichten · A02/B02: beide Seiten · E01: Lok · T01: Tender · F01/R01: Front/Heck · P01: Fahrwerk · S01: Stellwerk. Alle fünf Achsen sind gekuppelt.';
}
export function isTenderPreview(k: unknown): k is keyof typeof families {
  return typeof k === 'string' && Object.hasOwn(families, k);
}
