import { G80 } from '../shared/g80-geometry';
import { locomotiveClass } from '../simulation/locomotive-classes';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { updateG81Animation } from '../rendering/g81-animation';
import { g81PreviewMotion } from './asset-lab-g81-preview';
import { drawG81MotionLabels } from './asset-lab-g81-motion-labels';
import { Container } from '../rendering/scene';
import { createG81 } from '../rendering/g81-drawing';
import { G81 } from '../rendering/g81-spec';
import type { G81Variant } from '../rendering/g81-model';
import { serviceLocomotive, serviceLines } from '../simulation/train-services';
import { sampleFleet } from '../test-levels/sample-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { definition, type Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

export const goodsComparison = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'gueterloks';
export const g9Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'g9';
export const g80Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'g80';
export const g81Setup = () =>
  goodsComparison() ||
  g9Setup() ||
  g80Setup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'g81');
export const g81Zoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 50) /
      (goodsComparison() ? 22 : 44),
    (document.querySelector('#viewport')!.clientHeight - 45) /
      (goodsComparison() ? 32 : 38),
  );
export function g81Catalogue(
  short: boolean | 'g9' = false,
): Record<string, Definition> {
  const variants = {
    model: 'Kartenansicht',
    side: 'Seitenansicht',
    front: 'Frontansicht',
    rear: 'Rückansicht',
    chassis: 'Fahrwerk und Heusinger-Steuerung',
    engine: 'Lok einzeln',
    tender: short ? 'Tender 3 T 12 einzeln' : 'Tender 3 T 16,5 einzeln',
  };
  return Object.fromEntries(
    Object.entries(variants).map(([variant, label]) => [
      `${short === 'g9' ? 'g9' : short ? 'g80' : 'g81'}-model:${variant}`,
      {
        label: `${short === 'g9' ? 'G 9' : short ? 'G 8' : 'G8.1'} · Baukastenentwurf · ${label}`,
        prefix: short === 'g9' ? 'G9-' : short ? 'G80-' : 'G81-',
        category: 'vehicle',
        object: { type: 'g81', variant },
        vehicle: () => goodsVehicle(short),
      },
    ]),
  );
}
export function g81Defaults(): LabAsset[] {
  if (goodsComparison())
    return ['g80', 'g9', 'g81', 'g10l'].map((key, i) => ({
      id: ['G 8', 'G 9', 'G 8.1', 'G 10'][i],
      kind: key + '-model:side',
      x: 0,
      y: -10 + i * 8,
      angle: 0,
    }));
  if (g80Setup() || g9Setup())
    return standardDefaults().map((a) => ({
      ...a,
      kind: a.kind.replace(
        'g81-model:',
        g9Setup() ? 'g9-model:' : 'g80-model:',
      ),
    }));
  return standardDefaults();
}
function standardDefaults(): LabAsset[] {
  return [
    { id: 'A01', kind: 'g81-model:model', x: -10, y: -12, angle: Math.PI / 9 },
    { id: 'A02', kind: 'g81-model:side', x: 10, y: -12, angle: 0 },
    {
      id: 'B01',
      kind: 'g81-model:model',
      x: -10,
      y: -2,
      angle: (Math.PI * 10) / 9,
    },
    { id: 'B02', kind: 'g81-model:side', x: 10, y: -2, angle: Math.PI },
    { id: 'E01', kind: 'g81-model:engine', x: -10, y: 8, angle: 0 },
    { id: 'T01', kind: 'g81-model:tender', x: 8, y: 8, angle: Math.PI * 1.25 },
    { id: 'F01', kind: 'g81-model:front', x: -1.5, y: 18, angle: Math.PI / 2 },
    { id: 'R01', kind: 'g81-model:rear', x: 2.5, y: 18, angle: -Math.PI / 2 },
    { id: 'V11', kind: 't11-model:side', x: -10, y: 18, angle: 0 },
    { id: 'S01', kind: 'interlocking', x: 12, y: 18, angle: 0 },
  ];
}
export function labG81View(asset: LabAsset) {
  const variant = definition(asset.kind).object?.variant ?? 'model',
    end = ['front', 'rear'].includes(variant);
  const side = end || ['side', 'chassis', 'engine'].includes(variant);
  const angle = end
    ? Math.sin(asset.angle) >= 0
      ? Math.PI / 2
      : -Math.PI / 2
    : side
      ? Math.cos(asset.angle) < 0
        ? Math.PI
        : 0
      : asset.angle;
  return { side, angle };
}
export function drawLabG81(view: LabView, asset: LabAsset, state: LabState) {
  drawG81MotionLabels(view, asset, state);
  if (restoreNature(view, asset)) {
    animateG81(view, asset, state);
    return;
  }
  const { side, angle } = labG81View(asset),
    variant = (definition(asset.kind).object?.variant ?? 'model') as G81Variant;
  const g9 = asset.kind.startsWith('g9-') || asset.kind === 'loco:g9';
  const g8 = asset.kind.startsWith('g80-') || asset.kind === 'loco:g80';
  const object = new Container();
  object.addChild(
    comparisonTrack(
      angle,
      side,
      variant === 'tender' ? 3.7 : variant === 'engine' ? 6.1 : 10,
    ),
    createG81(
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      variant,
      g9 ? 'G 9 · 4117' : g8 ? 'G 8 · 4114' : undefined,
      g9 ? 'g9' : g8,
    ),
  );
  retainG81(view, asset, object);
  animateG81(view, asset, state);
}
function retainG81(view: LabView, asset: LabAsset, object: Container) {
  object.boundsArea = object.getLocalBounds().rectangle.clone();
  object.position.set(asset.x, asset.y);
  object.label = `vehicle:${asset.kind}:draft`;
  view.cars.addChild(object);
  view.hits.set(asset.id, object);
  retainNature(view, asset, object);
}
export function describeG81() {
  if (!g81Setup()) return;
  if (goodsComparison()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Preußische Güterloks · G 8 · G 9 · G 8.1 · G 10';
    document.querySelector('footer')!.textContent =
      'Von oben nach unten · G 8 · G 9 · G 8.1 · G 10 · gleicher Maßstab';
    return;
  }
  if (g9Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Preußen · G 9 · 4117 · 16,758 m · Tender 3 T 12';
    document.querySelector('footer')!.textContent =
      'G 9 in beiden Richtungen · Lok, Tender und Stellwerk im gleichen Maßstab';
    return;
  }
  if (g80Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Preußen · G 8 · 4114 · 16,938 m · Tender 3 T 12';
    document.querySelector('footer')!.textContent =
      'G 8 in beiden Richtungen · Lok, Tender und Stellwerk im gleichen Maßstab';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    `G8.1 · animierter Baukastenentwurf · ${G81.length.toLocaleString('de-DE')} m · 4 Kuppelachsen + Tender 3 T 16,5`;
  document.querySelector('footer')!.textContent =
    'A01/B01: beide Kartenrichtungen · A02/B02: Seitenansichten · E01: Lok · T01: Tender · F01/R01: Front/Heck · V11: abgenommene T11 · S01: Stellwerk. Lok und Tender sind getrennte Baugruppen. Formversuch zur Abnahme; Fahrwerk vorwärts/rückwärts und Sanddeckel im Animationstest. Seitenansicht oder Lok einzeln auswählen für Gestängenamen; unter Ansicht abschaltbar. Detailmaße und Anker sind vorläufig. Im Spiel: /?aufstellung=g81 und /?aufstellung=g81-kurve.';
}

function animateG81(view: LabView, asset: LabAsset, state: LabState) {
  updateG81Animation(
    view.hits.get(asset.id)!.children[1] as Container,
    g81PreviewMotion(asset, state),
  );
}

function goodsVehicle(short: boolean | 'g9') {
  return short
    ? locomotiveVehicle(
        locomotiveClass(short === 'g9' ? 'Preußische G 9' : G80.model)!,
        short === 'g9' ? 'g9-4117' : 'g80-4114',
        short === 'g9' ? 'G 9 · 4117' : 'G 8 · 4114',
      )
    : serviceLocomotive(sampleFleet(), serviceLines.freight);
}

export function goodsKey() {
  if (goodsComparison()) return 'ironjunction.assetLab.gueterloks.v1';
  if (g9Setup()) return 'ironjunction.assetLab.g9.v1';
  if (g80Setup()) return 'ironjunction.assetLab.g80.v1';
  return g81Setup() ? 'ironjunction.assetLab.g81.v2' : null;
}
