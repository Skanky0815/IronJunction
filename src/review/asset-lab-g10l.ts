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

export function g10lCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(VARIANTS).map(([variant, label]) => [
      `g10l-model:${variant}`,
      {
        label: `G 10 · Baukasten · ${label}`,
        prefix: 'G10L-',
        category: 'vehicle',
        object: { type: 'g10l', variant },
        vehicle: g10lVehicle,
      },
    ]),
  );
}

export function g10lDefaults(): LabAsset[] {
  return [
    { id: 'A01', kind: 'g10l-model:model', x: -12, y: -11, angle: Math.PI / 9 },
    { id: 'A02', kind: 'g10l-model:side', x: 12, y: -11, angle: 0 },
    {
      id: 'B01',
      kind: 'g10l-model:model',
      x: -12,
      y: 0,
      angle: (Math.PI * 10) / 9,
    },
    { id: 'B02', kind: 'g10l-model:side', x: 12, y: 0, angle: Math.PI },
    { id: 'E01', kind: 'g10l-model:engine', x: -15, y: 11, angle: 0 },
    { id: 'T01', kind: 'g10l-model:tender', x: -2, y: 11, angle: Math.PI / 6 },
    { id: 'F01', kind: 'g10l-model:front', x: 7, y: 11, angle: Math.PI / 2 },
    { id: 'R01', kind: 'g10l-model:rear', x: 12, y: 11, angle: -Math.PI / 2 },
    { id: 'P01', kind: 'g10l-model:chassis', x: 0, y: 17, angle: 0 },
    { id: 'S01', kind: 'interlocking', x: 19, y: 11, angle: 0 },
  ];
}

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
    createG10l(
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
  if (!g10lSetup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    `G 10 · Baukasten · ${G10L.length.toLocaleString('de-DE')} m · E h2 + 3 T 16,5`;
  document.querySelector('footer')!.textContent =
    'A01/B01: beide schrägen Ansichten · A02/B02: beide Seiten · E01: Lok · T01: Tender · F01/R01: Front/Heck · P01: Fahrwerk · S01: Stellwerk. Alle fünf Achsen sind gekuppelt.';
}
