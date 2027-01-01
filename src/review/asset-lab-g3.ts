import { mecklenburgSetup, elSetup, elViews, describeEl } from './el-freight';
import { Container } from '../rendering/scene';
import { updateG3Animation } from '../rendering/g3-animation';
import {
  createG3M,
  createG3El,
  createG3,
  G3_NUMBER,
} from '../rendering/g3-drawing';
import type { G3Variant } from '../rendering/g3-model';
import type { G3Motion } from '../rendering/g3-motion';
import { G3, G3M_RADIUS } from '../rendering/g3-spec';
import { sampleFleet } from '../test-levels/sample-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { definition } from './asset-lab-catalogue';
import type { Definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';

export const g3Setup = () =>
  mecklenburgSetup('g3') ||
  elSetup('g3') ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'g3');

export const g3Zoom = () =>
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
  tender: 'Tender 3 T 10,5',
  chassis: 'Fahrwerk',
};

export function g3Catalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(VARIANTS).map(([variant, label]) => [
      `g3-model:${variant}`,
      {
        label: `G 3 · Baukasten · ${label}`,
        prefix: 'G3-',
        category: 'vehicle',
        object: { type: 'g3', variant },
        vehicle: () => ({
          ...sampleFleet()['lok-01'],
          model: 'Preußische G 3',
          length: G3.length,
          number: G3_NUMBER,
        }),
      },
    ]),
  );
}

export function g3LabKey() {
  if (mecklenburgSetup('g3')) return 'ironjunction.assetLab.g3-mecklenburg.v1';
  return elSetup('g3')
    ? 'ironjunction.assetLab.g3-elsass.v1'
    : g3Setup()
      ? 'ironjunction.assetLab.g3.v1'
      : null;
}
export function g3Defaults(): LabAsset[] {
  return elViews(standardViews(), 'g3');
}
function standardViews(): LabAsset[] {
  return [
    { id: 'A01', kind: 'g3-model:model', x: -12, y: -11, angle: Math.PI / 9 },
    { id: 'A02', kind: 'g3-model:side', x: 12, y: -11, angle: 0 },
    {
      id: 'B01',
      kind: 'g3-model:model',
      x: -12,
      y: 0,
      angle: (Math.PI * 10) / 9,
    },
    { id: 'B02', kind: 'g3-model:side', x: 12, y: 0, angle: Math.PI },
    { id: 'E01', kind: 'g3-model:engine', x: -14, y: 11, angle: 0 },
    { id: 'T01', kind: 'g3-model:tender', x: -3, y: 11, angle: Math.PI / 6 },
    { id: 'F01', kind: 'g3-model:front', x: 7, y: 11, angle: Math.PI / 2 },
    { id: 'R01', kind: 'g3-model:rear', x: 12, y: 11, angle: -Math.PI / 2 },
    { id: 'P01', kind: 's9-model:model', x: 0, y: 21, angle: Math.PI / 9 },
    { id: 'S01', kind: 'interlocking', x: 19, y: 11, angle: 0 },
  ];
}

export function drawLabG3(view: LabView, asset: LabAsset, state: LabState) {
  if (restoreNature(view, asset)) return animate(view, asset, state);
  const { variant, side, angle } = labG3View(asset);
  const object = new Container({ label: `vehicle:${asset.kind}:draft` });
  object.addChild(
    comparisonTrack(
      angle,
      side,
      variant === 'tender' ? 3.6 : variant === 'engine' ? 5 : 8.5,
    ),
    (asset.kind.includes('g3-mecklenburg')
      ? createG3M
      : /^(loco:g3-elsass$|g3-elsass-model:)/.test(asset.kind)
        ? createG3El
        : createG3)(
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      variant,
      definition(asset.kind).vehicle?.().number,
    ),
  );
  object.position.set(asset.x, asset.y);
  object.boundsArea = object.getLocalBounds().rectangle.clone();
  view.cars.addChild(object);
  view.hits.set(asset.id, object);
  retainNature(view, asset, object);
  animate(view, asset, state);
}

function labG3View(asset: LabAsset) {
  const variant = definition(asset.kind).object!.variant as G3Variant;
  const side = ['side', 'front', 'rear', 'engine', 'chassis'].includes(variant);
  const flat = side && !['front', 'rear'].includes(variant);
  const angle = !flat ? asset.angle : Math.cos(asset.angle) < 0 ? Math.PI : 0;
  return { variant, side, angle };
}

function animate(view: LabView, asset: LabAsset, state: LabState) {
  updateG3Animation(
    view.hits.get(asset.id)!.children[1] as Container,
    g3PreviewMotion(asset, state),
  );
}

export function g3PreviewSpec(): PreviewSpec {
  return {
    kind: 'vehicle',
    title: 'G 3: Fahrwerk',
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

export function g3PreviewMotion(asset: LabAsset, state: LabState): G3Motion {
  const p = objectPreview(state, asset),
    time = Math.floor((p.elapsed ?? 0) * 24) / 24,
    t = Math.max(0, Math.min(1, time / 2.5)),
    eased = t * t * (3 - 2 * t);
  return {
    rotation: ['rolling', 'reverseRolling'].includes(p.value)
      ? ((p.value === 'rolling' ? -1 : 1) * time * (6 / 3.6)) /
        (asset.kind.includes('g3-mecklenburg') ? G3M_RADIUS : G3.radius)
      : 0,
    sand: p.value === 'half' ? eased : p.value === 'straight' ? 1 - eased : 0,
    water:
      p.value === 'doorOpen' ? eased : p.value === 'doorClosed' ? 1 - eased : 0,
  };
}

export function describeG3() {
  if (!g3Setup()) return;
  if (mecklenburgSetup('g3'))
    return describeEl('G 3 · 350 · C n2 + 3 T 10,5', 'M.F.F.E.');
  if (elSetup('g3')) return describeEl('G 3 · 1212 · C n2 + 2 T 10,5');
  document.querySelector('.toolbar > span')!.textContent =
    `G 3 · Baukasten · ${G3.length.toLocaleString('de-DE')} m · C n2 + 3 T 10,5`;
  document.querySelector('footer')!.textContent =
    'A01/B01: beide schrägen Ansichten · A02/B02: beide Seiten · E01: Lok · T01: Tender · F01/R01: Front/Heck · P01: S 9 zum Vergleich · S01: Stellwerk. Maße nach Normalienblatt 13 (Lok) und III 5a (Tender 3 T 10); Fahrwerk im Animationstest.';
}
