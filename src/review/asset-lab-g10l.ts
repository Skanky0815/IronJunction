import { s1PreviewMotion } from './asset-lab-s1-preview';
import { createS1 } from '../rendering/s1-drawing';
import { s1Vehicle } from './s1-vehicle';
import { Container } from '../rendering/scene';
import { updateG3Animation } from '../rendering/g3-animation';
import { createG10l } from '../rendering/g10l-drawing';
import type { G3Variant } from '../rendering/g3-model';
import type { G3Motion } from '../rendering/g3-motion';
import { G10L } from '../shared/g10l-geometry';
import { g10lVehicle } from './g10l-vehicle';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { definition } from './asset-lab-catalogue';
import type { Definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';

export const s1Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 's1';
export const g10lSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'g10l';

export const g10lZoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 50) / 50,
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

export function g10lCatalogue(s1 = false): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(VARIANTS).map(([variant, label]) => [
      `${s1 ? 's1' : 'g10l'}-model:${variant}`,
      {
        label: s1
          ? `S 1 · Baukasten · ${variant === 'tender' ? 'Tender 3 T 12' : label}`
          : `G 10 · Baukasten · ${label}`,
        prefix: s1 ? 'S1-' : 'G10L-',
        category: 'vehicle',
        object: { type: s1 ? 's1' : 'g10l', variant },
        vehicle: s1 ? s1Vehicle : g10lVehicle,
      },
    ]),
  );
}

export const tenderLabKey = () =>
  s1Setup()
    ? 'ironjunction.assetLab.s1.v1'
    : g10lSetup()
      ? 'ironjunction.assetLab.g10l.v2'
      : null;
export function g10lDefaults(): LabAsset[] {
  const prefix = s1Setup() ? 's1' : 'g10l';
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

export function drawLabG10l(view: LabView, asset: LabAsset, state: LabState) {
  if (restoreNature(view, asset)) return animate(view, asset, state);
  const { variant, side, angle } = labG10lView(asset);
  const object = new Container({ label: `vehicle:${asset.kind}:draft` });
  object.addChild(
    comparisonTrack(
      angle,
      side,
      variant === 'tender' ? 3.6 : variant === 'engine' ? 6.6 : 10,
    ),
    (isLabS1(asset) ? createS1 : createG10l)(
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

export function g10lPreviewSpec(): PreviewSpec {
  return {
    kind: 'vehicle',
    title: 'G 10: Fahrwerk',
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
      ? ((p.value === 'rolling' ? -1 : 1) * time * (6 / 3.6)) / G10L.radius
      : 0,
    sand: p.value === 'half' ? eased : p.value === 'straight' ? 1 - eased : 0,
    water:
      p.value === 'doorOpen' ? eased : p.value === 'doorClosed' ? 1 - eased : 0,
  };
}

export function describeG10l() {
  if (s1Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'S 1 · Normalbauart · 14,892 m · 1B n2 + 3 T 12';
    document.querySelector('footer')!.textContent =
      'A01/B01 · Karte   A02/B02 · Seiten   E01 · Lok   T01 · Tender   F01/R01 · Front und Heck   P01 · Fahrwerk   S01 · Stellwerk';
    return;
  }
  if (!g10lSetup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    `G 10 · Baukasten · ${G10L.length.toLocaleString('de-DE')} m · E h2 + 3 T 16,5`;
  document.querySelector('footer')!.textContent =
    'A01/B01: beide schrägen Ansichten · A02/B02: beide Seiten · E01: Lok · T01: Tender · F01/R01: Front/Heck · P01: Fahrwerk · S01: Stellwerk. Alle fünf Achsen sind gekuppelt.';
}
