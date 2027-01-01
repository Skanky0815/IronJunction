import { cityLayouts, type CityVariant } from '../rendering/t11-layout';
import {
  compareCity,
  compareT131P,
  compareT131,
  compareT13,
  compareT9,
  compareT16el,
  compareT9el,
  compareT4m,
  compareSivt,
  compareSvt,
  compareXiht,
  compareT43,
  compareT42,
  compareT41,
  compareT2,
  compareT1,
  compareT0,
  compareT20,
  compareT16,
  compareT15,
  compareT141,
  compareT14,
  compareT10,
  compareT8,
  compareT7,
  compareT6,
  compareT52,
  compareT51O,
  compareT51,
  compareT91,
  compareT92,
  comparisonCity,
  previewCity,
  cityAsset,
} from './city-comparison';
import { createT11Cutaway } from '../rendering/t11-cab-drawing';
import { t11Profile } from '../shared/cab-profile';
import { cabPreview } from './asset-lab-cab';
import { drawT11MotionLabels } from './asset-lab-t11-motion-labels';
import { updateT11Animation } from '../rendering/t11-animation';
import { t11PreviewMotion } from './asset-lab-t11-preview';
import { Container } from '../rendering/scene';
import { createT11 } from '../rendering/t11-drawing';
import { T11 } from '../rendering/t11-spec';
import { serviceLocomotive, serviceLines } from '../simulation/train-services';
import { sampleFleet } from '../test-levels/sample-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

export const t11Setup = () =>
  compareCity() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 't11');
export const t11Zoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 50) / 43,
    (document.querySelector('#viewport')!.clientHeight - 45) / 31,
  );
function alsaceCatalogue() {
  return {
    ...t11Catalogue('t16el'),
    ...t11Catalogue('t14el'),
    ...t11Catalogue('t9el'),
    ...t11Catalogue('t12el'),
  };
}
export function berlinCatalogue() {
  return {
    ...alsaceCatalogue(),
    ...t11Catalogue('t4m'),
    ...t11Catalogue('sivt'),
    ...t11Catalogue('svt'),
    ...t11Catalogue('xiht'),
    ...t11Catalogue('t43'),
    ...t11Catalogue('t42'),
    ...t11Catalogue('t41'),
    ...t11Catalogue('t2'),
    ...t11Catalogue('t1'),
    ...t11Catalogue('t0'),
    ...t11Catalogue('t20'),
    ...t11Catalogue('t16'),
    ...t11Catalogue('t15'),
    ...t11Catalogue('t141'),
    ...t11Catalogue('t14'),
    ...t11Catalogue('t10'),
    ...t11Catalogue('t8'),
    ...t11Catalogue('t7'),
    ...t11Catalogue('t6'),
    ...t11Catalogue('t52'),
    ...t11Catalogue('t51o'),
    ...t11Catalogue('t51'),
    ...t11Catalogue('t91'),
    ...t11Catalogue('t92'),
  };
}
function cityViews(key: CityVariant) {
  return {
    model: 'Kartenansicht',
    cab: 'Führerstand · Armaturen',
    side: 'Seitenansicht',
    front: 'Frontansicht',
    rear: 'Rückansicht',
    chassis:
      key === 't4m' ||
      key === 'sivt' ||
      key === 'svt' ||
      key === 'xiht' ||
      key === 't43' ||
      key === 't42' ||
      key === 't41' ||
      key === 't2' ||
      key === 't1'
        ? 'Fahrwerk und Kuppelstangen'
        : key === 't0'
          ? 'Fahrwerk und Einzelachsantrieb'
          : key === 't15'
            ? 'Fahrwerk und Hagans-Gestänge'
            : `Fahrwerk und ${key === 't7' ? 'Allan' : 'Heusinger'}-Steuerung`,
  };
}
export function t11Catalogue(
  key: CityVariant = 't11',
): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(cityViews(key))
      .filter(([v]) => key === 't11' || v !== 'cab')
      .map(([variant, label]) => [
        `${key}-model:${variant}`,
        {
          label: `${cityLayouts[key].model} · ${label}`,
          prefix: key.toUpperCase() + '-',
          category: 'vehicle',
          object: { type: 't11', variant },
          vehicle: () =>
            key !== 't11'
              ? previewCity(key)
              : serviceLocomotive(sampleFleet(), serviceLines.passenger),
        },
      ]),
  );
}
export function t11Defaults(): LabAsset[] {
  if (compareCity()) return comparisonCity();
  return [
    { id: 'A01', kind: 't11-model:model', x: -10, y: -8, angle: Math.PI / 9 },
    { id: 'A02', kind: 't11-model:side', x: 6, y: -8, angle: 0 },
    {
      id: 'B01',
      kind: 't11-model:model',
      x: -10,
      y: 0,
      angle: (10 * Math.PI) / 9,
    },
    { id: 'B02', kind: 't11-model:side', x: 6, y: 0, angle: Math.PI },
    { id: 'F01', kind: 't11-model:front', x: 16, y: -8, angle: Math.PI / 2 },
    { id: 'R01', kind: 't11-model:rear', x: 16, y: 0, angle: -Math.PI / 2 },
    { id: 'C01', kind: 't11-model:chassis', x: -10, y: 9, angle: 0 },
    { id: 'T03', kind: 't3-model:side', x: 6, y: 9, angle: 0 },
    { id: 'P01', kind: 'coach-side:c3', x: -10, y: 16, angle: 0 },
    { id: 'K11', kind: 't11-model:cab', x: 16, y: 10, angle: -Math.PI / 2 },
    { id: 'S01', kind: 'interlocking', x: 8, y: 16, angle: 0 },
  ];
}
export function labT11View(asset: LabAsset) {
  const variant = asset.kind.split(':')[1],
    end = ['front', 'rear'].includes(variant);
  const side = end || ['side', 'chassis'].includes(variant);
  const angle = end
    ? Math.sin(asset.angle) >= 0
      ? Math.PI / 2
      : -Math.PI / 2
    : side
      ? Math.cos(asset.angle) < 0
        ? Math.PI
        : 0
      : asset.angle;
  return { side, angle, key: cityAsset(asset.kind) };
}
export function drawLabT11(view: LabView, asset: LabAsset, state: LabState) {
  if (asset.kind === 't11-model:cab') return drawCab(view, asset, state);
  drawT11MotionLabels(view, asset, state);
  if (restoreNature(view, asset)) return refresh(view, asset, state);
  const { side, angle, key } = labT11View(asset),
    object = new Container();
  object.addChild(
    comparisonTrack(
      angle,
      side,
      ['front', 'rear'].includes(asset.kind.split(':')[1]) ? 1.8 : 6.0,
    ),
    createT11(
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      asset.kind.endsWith(':chassis'),
      cityLayouts[key].number,
      key,
    ),
  );
  retainT11(view, asset, object);
  refresh(view, asset, state);
}
function retainT11(view: LabView, asset: LabAsset, object: Container) {
  object.boundsArea = object.getLocalBounds().rectangle.clone();
  object.position.set(asset.x, asset.y);
  object.label = `vehicle:${asset.kind}:draft`;
  view.cars.addChild(object);
  view.hits.set(asset.id, object);
  retainNature(view, asset, object);
}
function berlinTitle() {
  if (compareT9el()) return 'Elsaß-Lothringen · T 9.3 · 7051 und T 12 · 7716';
  if (compareT4m()) return 'Mecklenburg · T 4 · 714';
  if (compareSivt()) return 'Sachsen · IV T · Hartmann 1767 · 1906';
  if (compareSvt()) return 'Sachsen · V T · Berggeist 616 · 1878';
  if (compareXiht()) return 'Sachsen · XI HT · Hartmann 2001 · 1908';
  if (compareT43()) return 'Preußen · T 4.3 · Erfurt 6401 · 1898';
  if (compareT42()) return 'Preußen · T 4.2 · Halle 6501 · 1895';
  if (compareT41()) return 'Preußen · T 4.1 · Stadtbahn · 1890';
  if (compareT2()) return 'Preußen · T 2 · Magdeburg 1504 · 1884';
  if (compareT1()) return 'Preußen · T 1 · Bromberg 810 · 1882';
  if (compareT0()) return 'Preußen · T 0 · Hannover 6001 · 1883';
  if (compareT20()) return 'Preußen · T 20 · 77 002 · 1922';
  if (compareT16el()) return 'Elsaß-Lothringen · T 16 · 8105';
  if (compareT16()) return 'Preußen · T 16 · Erfurt 8115';
  if (compareT15()) return 'Preußen · T 15 · Hagans';
  if (compareT141()) return 'Preußen · T 14.1 und T 14';
  if (compareT14()) return 'T 14 · Preußen 8504 und Elsaß-Lothringen 8521';
  if (compareT10()) return 'Preußische T 10 · 6213';
  if (compareT8()) return 'Preußische T 8 · 6210';
  if (compareT7()) return 'Preußische T 7 · 6209';
  if (compareT6()) return 'Preußische T 6 · Berlin 2201';
  if (compareT52()) return 'Preußische T 5.2 · 6207';
  if (compareT51O()) return 'Oldenburgische T 5.1 · 185';
  if (compareT51()) return 'Preußische T 5.1 · 6206';
  if (compareT91()) return 'T 9.1 · Cöln 7270 und T 9.2 · Mainz 1832';
}
export function describeT11() {
  if (!t11Setup()) return;
  if (compareT131P() || compareT131() || compareT13()) return describeUnion();
  const name = berlinTitle();
  if (name) {
    document.querySelector('.toolbar > span')!.textContent = name;
    return;
  }
  if (compareT9() || compareT92()) {
    document.querySelector('.toolbar > span')!.textContent = compareT92()
      ? 'Mainz 1832 · Halle 7081'
      : 'Preußische T 9.3 · Württembergische T 9';
    return;
  }
  if (compareCity()) {
    document.querySelector('.toolbar > span')!.textContent =
      'T 9.3 · T 11 · T 12';
    document.querySelector('footer')!.textContent =
      'Von links nach rechts stehen T 9.3, T 11 und T 12 im gleichen Maßstab. Die Reihen zeigen Schrägansicht, Gegenseite, Fahrwerk und beide Stirnseiten.';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    `T11 · animierter Baukastenentwurf · ${T11.length.toLocaleString('de-DE')} m · 1 Vorlaufachse + 3 Kuppelachsen`;
  document.querySelector('footer')!.textContent =
    'A01/B01: Kartenansicht in beiden Ausrichtungen · A02/B02: Seitenansicht · F01/R01: Front/Rückwand · C01: eigenes Fahrwerk und Heusinger-Steuerung · T03: abgenommene T3 · P01: C3-Abteilwagen · S01: Stellwerk. Alles im gemeinsamen Maßstab. Fahrwerk vorwärts/rückwärts und Klappen im Animationstest; Prototyp zur Abnahme, ohne Rauch. Wasser-, Kohle-, Licht-, Kupplungs- und Personalanker sind vorläufig.';
}
function drawCab(view: LabView, asset: LabAsset, state: LabState) {
  if (!restoreNature(view, asset)) {
    const root = new Container(),
      cab = createT11Cutaway(view.coalMaterials),
      d = -(T11.cabFront + T11.cabRear) / 2;
    cab.position.set(d * Math.cos(asset.angle), d * Math.sin(asset.angle));
    root.addChild(cab);
    retainT11(view, asset, root);
  }
  const cab = view.hits.get(asset.id)!.children[0] as ReturnType<
    typeof createT11Cutaway
  >;
  cab.updateCab(asset.angle, cabPreview(t11Profile, asset, state));
}
function refresh(view: LabView, asset: LabAsset, state: LabState) {
  updateT11Animation(
    view.hits.get(asset.id)!.children[1] as Container,
    t11PreviewMotion(asset, state),
  );
}

function describeUnion() {
  if (compareT131P()) {
    document.querySelector('.toolbar > span')!.textContent =
      'T 13.1 · Oldenburg und Preußen';
    document.querySelector('footer')!.textContent =
      'Links Oldenburg 286, rechts Königsberg 7910. Beide im Maßstab 1:1.';
    return;
  }
  if (compareT131() || compareT13()) {
    document.querySelector('.toolbar > span')!.textContent = compareT131()
      ? 'Oldenburg · T 13 und T 13.1'
      : 'T 13 · Bauart Union · 11,10 m';
    document.querySelector('footer')!.textContent = compareT131()
      ? 'Links die Nassdampflok 219, rechts die Heißdampflok 286.'
      : 'Preußen · Oldenburg · Elsaß-Lothringen. Schrägansicht, Gegenseite, Fahrwerk, Front und Heck.';
    return;
  }
}
