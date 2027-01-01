import { g81Region } from '../rendering/g81-livery';
import { mecklenburgSetup, elSetup, elViews, describeEl } from './el-freight';
import { type GoodsVariant } from '../shared/g9-geometry';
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
const specialGoodsKey = () => {
  const key =
    typeof location === 'undefined'
      ? null
      : new URLSearchParams(location.search).get('setup');
  return key === 'g83' ||
    key === 'g82' ||
    key === 'g71' ||
    key === 'g73' ||
    key === 'g72'
    ? key
    : null;
};
export const g9Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'g9';
export const g80Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'g80';
export const g81Setup = () =>
  mecklenburgSetup() ||
  elSetup('g81') ||
  goodsComparison() ||
  !!specialGoodsKey() ||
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
function tenderLabel(short: string | boolean) {
  if (short === 'g83') return 'Tender 3 T 20';
  return short && short !== 'g82' ? 'Tender 3 T 12' : 'Tender 3 T 16,5';
}
export function g81Catalogue(
  short: GoodsVariant = false,
): Record<string, Definition> {
  const key = typeof short === 'string' ? short : short ? 'g80' : 'g81';
  const name = goodsName(key);
  const variants = {
    model: 'Kartenansicht',
    side: 'Seitenansicht',
    front: 'Frontansicht',
    rear: 'Rückansicht',
    chassis:
      short === 'g71' || short === 'g73' || short === 'g72'
        ? 'Fahrwerk und Kuppelstangen'
        : 'Fahrwerk und Heusinger-Steuerung',
    engine: 'Lok einzeln',
    tender: tenderLabel(short) + ' einzeln',
  };
  return Object.fromEntries(
    Object.entries(variants).map(([variant, label]) => [
      `${key}-model:${variant}`,
      {
        label: `${name} · Baukastenentwurf · ${label}`,
        prefix: key.toUpperCase() + '-',
        category: 'vehicle',
        object: { type: 'g81', variant },
        vehicle: () => goodsVehicle(key),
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
  if (!!specialGoodsKey() || g80Setup() || g9Setup())
    return standardDefaults().map((a) => ({
      ...a,
      kind: a.kind.replace(
        'g81-model:',
        specialGoodsKey()
          ? specialGoodsKey() + '-model:'
          : g9Setup()
            ? 'g9-model:'
            : 'g80-model:',
      ),
    }));
  return elViews(standardDefaults(), 'g81');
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
  const short = labGoodsVariant(asset.kind);
  const vehicle = definition(asset.kind).vehicle?.();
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
      vehicle?.number,
      short,
      g81Region(vehicle?.model ?? ''),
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
function describeSpecialGoods(key: string) {
  const v = goodsVehicle(key);
  document.querySelector('.toolbar > span')!.textContent =
    'Preußen · ' +
    v.number +
    ' · ' +
    v.length.toLocaleString('de-DE') +
    ' m · ' +
    tenderLabel(key);
  document.querySelector('footer')!.textContent =
    goodsName(key) +
    ' in beiden Richtungen · Lok, Tender und Stellwerk im gleichen Maßstab';
}
export function describeG81() {
  if (!g81Setup()) return;
  if (mecklenburgSetup())
    return describeEl('G 8.1 · 481 · D h2 + 3 T 16,5', 'M.F.F.E.');
  if (elSetup('g81')) return describeEl('G 8.1 · 5151 · D h2 + 3 T 16,5');
  if (goodsComparison()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Preußische Güterloks · G 8 · G 9 · G 8.1 · G 10';
    document.querySelector('footer')!.textContent =
      'Von oben nach unten · G 8 · G 9 · G 8.1 · G 10 · gleicher Maßstab';
    return;
  }
  if (!!specialGoodsKey() || g9Setup() || g80Setup()) {
    describeSpecialGoods(specialGoodsKey() ?? (g9Setup() ? 'g9' : 'g80'));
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

function goodsName(key: string) {
  if (key === 'g83') return 'G 8.3';
  if (key === 'g82') return 'G 8.2';
  if (key === 'g73') return 'G 7.3';
  if (key === 'g72') return 'G 7.2';
  return key === 'g71'
    ? 'G 7.1'
    : key === 'g9'
      ? 'G 9'
      : key === 'g80'
        ? 'G 8'
        : 'G 8.1';
}
function goodsVehicle(key: string) {
  if (key === 'g81')
    return serviceLocomotive(sampleFleet(), serviceLines.freight);
  const spec = locomotiveClass('Preußische ' + goodsName(key))!;
  return locomotiveVehicle(
    spec,
    key + '-' + spec.number.split(' · ')[1],
    spec.number,
  );
}
export function labGoodsVariant(kind: string): GoodsVariant {
  const key = kind.startsWith('loco:') ? kind.slice(5) : kind.split('-')[0];
  return key === 'g83' ||
    key === 'g82' ||
    key === 'g73' ||
    key === 'g72' ||
    key === 'g71' ||
    key === 'g9'
    ? key
    : key === 'g80';
}
export function goodsKey() {
  if (mecklenburgSetup()) return 'ironjunction.assetLab.g81-mecklenburg.v1';
  if (elSetup('g81')) return 'ironjunction.assetLab.g81-elsass.v1';
  if (goodsComparison()) return 'ironjunction.assetLab.gueterloks.v1';
  if (specialGoodsKey())
    return 'ironjunction.assetLab.' + specialGoodsKey() + '.v1';
  if (g9Setup()) return 'ironjunction.assetLab.g9.v1';
  if (g80Setup()) return 'ironjunction.assetLab.g80.v1';
  return g81Setup() ? 'ironjunction.assetLab.g81.v2' : null;
}
