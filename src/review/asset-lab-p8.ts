import { p8Numbers } from '../shared/p8-geometry';
import { updateP8Animation } from '../rendering/p8-animation';
import { p8PreviewMotion } from './asset-lab-p8-preview';
import { drawP8MotionLabels } from './asset-lab-p8-motion-labels';
import { Container } from '../rendering/scene';
import { createP8 } from '../rendering/p8-drawing';
import type { P8Variant } from '../rendering/p8-model';
import { P8 } from '../rendering/p8-spec';
import { previewP8, compareP8, comparisonP8 } from './p8-comparison';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { definition } from './asset-lab-catalogue';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';
function regionalP8() {
  if (typeof location === 'undefined') return;
  const key = new URLSearchParams(location.search).get('setup');
  if (key === 'p8-mecklenburg' || key === 'p8-oldenburg') return key;
}
export const p8Setup = () =>
  typeof location !== 'undefined' &&
  (!!regionalP8() ||
    compareP8() ||
    new URLSearchParams(location.search).get('setup') === 'p8');
export const p8Detail = () =>
  typeof location !== 'undefined' &&
  ['detail', 'ansichten'].includes(
    new URLSearchParams(location.search).get('ansicht') ?? '',
  );
export const p8Zoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 50) /
      (p8Detail() ? 22 : 46),
    (document.querySelector('#viewport')!.clientHeight - 45) / 34,
  );
const titles = {
  preussen: 'P8 · Baukasten · ',
  baden: 'P 8 · Baden 1153 · ',
  oldenburg: 'Oldenburg P 8 · 290 · 1922 · ',
  mecklenburg: 'M.F.F.E. P 8 · 251 · ',
};
export function p8Catalogue(
  region: keyof typeof p8Numbers = 'preussen',
): Record<string, Definition> {
  const variants = {
    model: 'Kartenansicht',
    side: 'Seitenansicht',
    front: 'Frontansicht',
    rear: 'Rückansicht',
    engine: 'Lok einzeln',
    tender: 'Tender 2’2’ T21,5',
    chassis: 'Fahrwerk',
    'bogie-left': 'Vorläufer · Schwenkprobe links',
    'bogie-right': 'Vorläufer · Schwenkprobe rechts',
  };
  return Object.fromEntries(
    Object.entries(variants).map(([variant, label]) => [
      (region === 'preussen' ? 'p8-model:' : 'p8-' + region + ':') + variant,
      {
        label: titles[region] + label,
        prefix: 'P8-',
        category: 'vehicle',
        object: { type: 'p8', variant },
        vehicle: () => previewP8(region),
      },
    ]),
  );
}
export function p8Defaults(): LabAsset[] {
  const assets = p8Layouts();
  const key = regionalP8();
  return key
    ? assets.map((a) => ({
        ...a,
        kind: a.kind.replace('p8-model:', key + ':'),
      }))
    : assets;
}
function p8Layouts(): LabAsset[] {
  if (compareP8()) return comparisonP8();
  if (p8Detail())
    return [
      { id: 'A01', kind: 'p8-model:model', x: 0, y: -4, angle: Math.PI / 8 },
      { id: 'A02', kind: 'p8-model:side', x: 0, y: 7, angle: 0 },
      ...p8DetailComparisons(),
    ];
  return [
    { id: 'A01', kind: 'p8-model:model', x: -11, y: -11, angle: Math.PI / 9 },
    { id: 'A02', kind: 'p8-model:side', x: 11, y: -11, angle: 0 },
    {
      id: 'B01',
      kind: 'p8-model:model',
      x: -11,
      y: 0,
      angle: (Math.PI * 10) / 9,
    },
    { id: 'B02', kind: 'p8-model:side', x: 11, y: 0, angle: Math.PI },
    { id: 'E01', kind: 'p8-model:engine', x: -13, y: 11, angle: 0 },
    { id: 'T01', kind: 'p8-model:tender', x: 0, y: 11, angle: Math.PI / 6 },
    { id: 'F01', kind: 'p8-model:front', x: 7, y: 11, angle: Math.PI / 2 },
    { id: 'R01', kind: 'p8-model:rear', x: 12, y: 11, angle: -Math.PI / 2 },
    { id: 'S01', kind: 'interlocking', x: 19, y: 11, angle: 0 },
  ];
}
export function drawLabP8(view: LabView, asset: LabAsset, state: LabState) {
  drawP8MotionLabels(view, asset, state);
  if (restoreNature(view, asset)) {
    animateP8(view, asset, state);
    return;
  }
  const object = buildP8(view, asset);
  object.position.set(asset.x, asset.y);
  object.boundsArea = object.getLocalBounds().rectangle.clone();
  view.cars.addChild(object);
  view.hits.set(asset.id, object);
  retainNature(view, asset, object);
  animateP8(view, asset, state);
}
export function describeP8() {
  if (!p8Setup()) return;
  if (compareP8()) {
    document.querySelector('.toolbar > span')!.textContent =
      'P 8 · Preußen 2424 und Baden 1153';
    document.querySelector('footer')!.textContent =
      'Karlsruher Los 1922 · Entwurf · Schrägansicht und Gegenseite';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    `P8 · Baukasten · ${P8.length.toLocaleString('de-DE')} m · 2’C h2 + 2’2’ T21,5`;
  document.querySelector('footer')!.textContent =
    (p8Detail()
      ? 'A01: Schrägansicht · A02: bisherige Seite · B01: Gegenseite · F01/R01: Front/Heck oben. '
      : 'A01/B01: beide schrägen Ansichten · A02/B02: beide Seiten · E01: Lok · T01: Tender · F01/R01: Front/Heck · S01: Stellwerk. ') +
    'Abgenommenes P8-Modell. Fahrwerk vorwärts/rückwärts, Sand- und Wasserdeckel im Animationstest. Seitenansicht auswählen für Gestängenamen; unter Ansicht abschaltbar. Lok, Tender und Anker werden gemeinsam mit dem Spielmodell verwendet.';
}

export function labP8View(asset: LabAsset) {
  const variant = definition(asset.kind).object!.variant as P8Variant;
  const side = ['side', 'front', 'rear', 'engine', 'chassis'].includes(variant);
  const angle =
    side && !['front', 'rear'].includes(variant)
      ? Math.cos(asset.angle) < 0
        ? Math.PI
        : 0
      : asset.angle;
  return { variant, side, angle };
}

function p8DetailComparisons(): LabAsset[] {
  return [
    { id: 'B01', kind: 'p8-model:side', x: 0, y: 15, angle: Math.PI },
    { id: 'F01', kind: 'p8-model:front', x: -4.5, y: -12, angle: Math.PI / 2 },
    { id: 'R01', kind: 'p8-model:rear', x: 4.5, y: -12, angle: -Math.PI / 2 },
  ];
}
export function p8Comparisons(assets: LabAsset[]) {
  if (!p8Setup() || !p8Detail()) return assets;
  return [
    ...assets,
    ...p8DetailComparisons().filter((a) => !assets.some((b) => b.id === a.id)),
  ];
}

function animateP8(view: LabView, asset: LabAsset, state: LabState) {
  updateP8Animation(
    view.hits.get(asset.id)!.children[1] as Container,
    p8PreviewMotion(asset, state),
  );
}

export const p8Key = () =>
  regionalP8()
    ? 'ironjunction.assetLab.' + regionalP8() + '.v1'
    : compareP8()
      ? 'ironjunction.assetLab.p8-vergleich.v1'
      : p8Setup()
        ? `ironjunction.assetLab.p8.${p8Detail() ? 'detail' : 'matrix'}.v1`
        : null;

function buildP8(view: LabView, asset: LabAsset) {
  const { variant, side, angle } = labP8View(asset);
  const region = asset.kind.includes('p8-oldenburg')
    ? 'oldenburg'
    : asset.kind.includes('p8-mecklenburg')
      ? 'mecklenburg'
      : asset.kind.includes('p8-baden')
        ? 'baden'
        : 'preussen';
  const object = new Container({ label: `vehicle:${asset.kind}:draft` });
  object.addChild(
    comparisonTrack(
      angle,
      side,
      variant === 'tender' ? 3.5 : variant === 'engine' ? 6 : 10,
    ),
    createP8(
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      variant,
      p8Numbers[region],
      region,
    ),
  );
  return object;
}
