import { T161_EL } from '../shared/t161-geometry';
import { createT161Cutaway } from '../rendering/t161-cab-drawing';
import { cabPreview, cabPreviewSpec } from './asset-lab-cab';
import { t161Profile } from '../shared/cab-profile';
import { coachLayer } from '../rendering/compartment-coach-paint';
import { point, transform } from '../rendering/modular/assembly';
import {
  COUPLING_PIVOT_INSET,
  screwCouplingPart,
} from '../rendering/screw-coupling-model';
import { Container } from '../rendering/scene';
import { createT161, updateT161, T161_NUMBER } from '../rendering/t161-drawing';
import { T161 } from '../rendering/t161-gear';
import { sampleFleet } from '../test-levels/sample-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import type { Definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { labT11View } from './asset-lab-t11';
import { hatchStates } from './asset-lab-hatch-states';

const elSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't161el';
export const t161Setup = () =>
  elSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 't161');
export const t161HatchSetup = () =>
  t161Setup() && new URLSearchParams(location.search).has('klappen');
export const hatchZoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 24) / 15,
    (document.querySelector('#viewport')!.clientHeight - 30) / 10,
  );
export const t161CabSetup = () =>
  t161Setup() && new URLSearchParams(location.search).has('stand');
export const cabZoom = () =>
  Math.min(
    document.querySelector('#viewport')!.clientWidth / 6,
    document.querySelector('#viewport')!.clientHeight / 6,
    110,
  );
export const t161RearSetup = () =>
  t161Setup() && new URLSearchParams(location.search).has('heck');
export const rearZoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 24) / 15,
    (document.querySelector('#viewport')!.clientHeight - 30) / 18,
  );
export function t161Catalogue() {
  return { ...catalogue(false), ...catalogue(true) };
}
function variants() {
  return {
    model: 'Kartenansicht',
    side: 'Seitenporträt',
    chassis: 'Fahrwerk',
    front: 'Front',
    rear: 'Heck',
    cab: 'Führerstand · Armaturen',
  };
}
function catalogue(el: boolean): Record<string, Definition> {
  const prefix = el ? 't161el-model:' : 't161-model:';
  return Object.fromEntries(
    Object.entries(variants())
      .filter(([v]) => !el || v !== 'cab')
      .map(([variant, label]) => [
        prefix + variant,
        {
          label:
            (el ? 'E.L. T 16.1 · 8114 · ' : 'T 16.1 · Essen 8158 · ') + label,
          prefix: 'T161-',
          category: 'vehicle',
          object: { type: 't161', variant },
          vehicle: () => ({
            ...sampleFleet()['lok-01'],
            model: el ? T161_EL.model : 'Preußische T 16.1',
            number: el ? T161_EL.number : T161_NUMBER,
            length: T161.length,
          }),
        },
      ]),
  );
}
export function t161Defaults(): LabAsset[] {
  if (elSetup())
    return t161ExteriorDefaults()
      .filter((a) => a.kind !== 't161-model:cab')
      .map((a) => ({
        ...a,
        kind: a.kind.replace('t161-model:', 't161el-model:'),
      }));
  if (t161CabSetup())
    return [
      {
        id: 'F01',
        kind: 'personnel:t161-open',
        x: 2.55,
        y: -1.1,
        angle: -0.76,
      },
    ];
  if (t161HatchSetup())
    return [
      { id: 'K01', kind: 't161-model:model', x: -0.4, y: 1, angle: 0.36 },
    ];
  return t161ExteriorDefaults();
}
function t161ExteriorDefaults(): LabAsset[] {
  if (t161RearSetup())
    return [
      {
        id: 'H01',
        kind: 't161-model:rear',
        x: -4.4,
        y: -3,
        angle: -Math.PI / 2,
      },
      { id: 'H02', kind: 't161-model:model', x: 2, y: -2, angle: -0.81 },
      { id: 'H03', kind: 't161-model:side', x: 0, y: 8, angle: 0 },
    ];

  return [
    { id: 'A01', kind: 't161-model:model', x: -8, y: -8, angle: 0.39 },
    { id: 'A02', kind: 't161-model:side', x: 8, y: -8, angle: 0 },
    { id: 'B01', kind: 't161-model:model', x: -8, y: 1, angle: Math.PI + 0.39 },
    { id: 'B02', kind: 't161-model:side', x: 8, y: 1, angle: Math.PI },
    { id: 'C01', kind: 't161-model:chassis', x: -8, y: 10, angle: 0 },
    { id: 'K16', kind: 't161-model:cab', x: 1.6, y: 10, angle: -Math.PI / 2 },
    { id: 'S01', kind: 'interlocking', x: 8, y: 10, angle: 0 },
  ];
}
export function t161PreviewSpec(variant: string): PreviewSpec {
  if (variant === 'cab') return cabPreviewSpec(t161Profile);
  return {
    kind: 'vehicle',
    title:
      variant === 'chassis'
        ? 'T 16.1 · Fahrwerk'
        : 'T 16.1 · Fahrwerk und Klappen',
    duration: 11,
    states: [
      { value: 'halt', label: 'Stillstand' },
      { value: 'rolling', label: 'Vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Rückwärts · 6 km/h' },
      ...(variant === 'chassis'
        ? []
        : [
            ...hatchStates(),
            { value: 'hatchOpen' as const, label: 'Sanddeckel öffnen' },
            { value: 'hatchClosed' as const, label: 'Sanddeckel schließen' },
          ]),
    ],
  };
}
function previewMotion(object: Container, asset: LabAsset, state: LabState) {
  const { water, coal, sand, door, timing } = hatchMotion(asset, state);
  updateT161(
    object,
    rotationFor(state, asset),
    { water, coal, sand },
    door,
    timing,
  );
}
export function hatchMotion(asset: LabAsset, state: LabState) {
  const preview = objectPreview(state, asset),
    t = preview.elapsed ?? 0;
  const progress = Math.min(1, t / 2.5);
  const eased = progress * progress * (3 - 2 * progress);
  const amount = (open: string, close: string) => {
    if (preview.value === open || preview.value === 'full') return eased;
    if (preview.value === close || preview.value === 'empty') return 1 - eased;
    return 0;
  };
  const water = amount('on', 'off'),
    coal = amount('doorOpen', 'doorClosed'),
    door = amount('opening', 'closing');
  const timing =
    preview.value === 'proceed' && t > 0 && t < 11
      ? { elapsed: t, remaining: 11 - t }
      : null;
  return {
    water,
    coal,
    door,
    timing,
    entry: amount('entryOpen', 'entryClosed'),
    sand: amount('hatchOpen', 'hatchClosed'),
  };
}
export function labT161View(asset: LabAsset) {
  return labT11View(
    asset.kind.endsWith(':rear') && asset.angle === 0
      ? { ...asset, angle: -Math.PI / 2 }
      : asset,
  );
}
function drawCab(view: LabView, asset: LabAsset, state: LabState) {
  if (!restoreNature(view, asset)) {
    const root = new Container(),
      cab = createT161Cutaway(view.coalMaterials);
    cab.position.set(
      2.83 * Math.cos(asset.angle),
      2.83 * Math.sin(asset.angle),
    );
    root.addChild(cab);
    root.position.set(asset.x, asset.y);
    root.boundsArea = root.getLocalBounds().rectangle.clone();
    root.label = 'vehicle:' + asset.kind + ':draft';
    view.cars.addChild(root);
    view.hits.set(asset.id, root);
    retainNature(view, asset, root);
  }
  const cab = view.hits.get(asset.id)!.children[0] as ReturnType<
    typeof createT161Cutaway
  >;
  cab.updateCab(asset.angle, cabPreview(t161Profile, asset, state));
}
export function drawLabT161(view: LabView, asset: LabAsset, state: LabState) {
  if (asset.kind === 't161-model:cab') return drawCab(view, asset, state);
  const el =
    asset.kind === 'loco:t161el' || asset.kind.startsWith('t161el-model:');
  const { angle, side } = labT161View(asset),
    object = new Container({ label: 'vehicle:' + asset.kind + ':draft' });
  if (restoreNature(view, asset)) {
    const loco = view.hits.get(asset.id)!.children[1] as Container;
    previewMotion(loco, asset, state);
    return;
  }
  object.addChild(
    comparisonTrack(angle, side, /:(front|rear)$/.test(asset.kind) ? 1.8 : 6.7),
    createT161(
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      asset.kind.endsWith(':chassis'),
      el ? T161_EL.number : T161_NUMBER,
      el,
    ),
    labCouplings(view, angle, side),
  );
  object.position.set(asset.x, asset.y);
  object.boundsArea = object.getLocalBounds().rectangle.clone();
  view.cars.addChild(object);
  view.hits.set(asset.id, object);
  retainNature(view, asset, object);
  previewMotion(object.children[1] as Container, asset, state);
}
export function rotationFor(state: LabState, asset: LabAsset) {
  const preview = objectPreview(state, asset),
    direction =
      preview.value === 'rolling'
        ? -1
        : preview.value === 'reverseRolling'
          ? 1
          : 0;
  return (direction * (preview.elapsed ?? 0) * 6) / 3.6 / T161.radius;
}
export function describeT161() {
  if (!t161Setup()) return;
  if (elSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Elsaß-Lothringen · T 16.1 · 8114';
    document.querySelector('footer')!.textContent =
      'A01/B01 Kartenansichten · A02/B02 Seitenporträts · C01 Fahrwerk · S01 Stellwerk';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'T 16.1 · Essen 8158 · E h2t · 12,66 m';
  document.querySelector('footer')!.textContent = t161HatchSetup()
    ? 'K01 · Rauchkammertür, Kohleklappe und Wasserklappen'
    : t161CabSetup()
      ? 'F01 · Führerstand mit Lokführer und Heizer · Dach und rechte Seitenwand ausgeblendet'
      : t161RearSetup()
        ? 'H01 Rückwand · H02 Schrägansicht · H03 Seitenansicht'
        : 'A01/B01 Kartenansichten · A02/B02 Seitenporträts · C01 Fahrwerk · K16 Führerstand · S01 Stellwerk';
}

function labCouplings(view: LabView, angle: number, side: boolean) {
  const coupling = screwCouplingPart('hang');
  const parts = [-1, 1].map((end) => ({
    ...coupling,
    id: coupling.id + ':' + end,
    position: transform(
      point(end * (T161.length / 2 - COUPLING_PIVOT_INSET)),
      point(),
      angle,
    ),
    angle: angle + (end < 0 ? Math.PI : 0),
  }));
  return coachLayer(
    parts,
    { ...view.coalMaterials, ...view.platformMaterials },
    side,
  );
}

export function t161StorageKey() {
  if (elSetup()) return 'ironjunction.assetLab.t161el.v1';
  return (
    (t161HatchSetup() ? 'ironjunction.assetLab.t161.klappen.v1' : null) ??
    (t161CabSetup() ? 'ironjunction.assetLab.t161.stand.v1' : null) ??
    (t161RearSetup() ? 'ironjunction.assetLab.t161.heck.v1' : null) ??
    (t161Setup() ? 'ironjunction.assetLab.t161.v2' : null) ??
    null
  );
}
