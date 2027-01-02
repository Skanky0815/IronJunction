import { describeRegional, elSetup } from './el-express';
import { expressViews } from './express-views';
import { ciwlKeys } from '../shared/ciwl-studies';
import { ciwlSetup, ciwlDefaults, describeCiwl } from './ciwl';
import { schwerinSetup, schwerinDefaults, describeSchwerin } from './schwerin';
import { diningKeys } from '../shared/dining-coaches';
import { diningSetup, diningDefaults, describeDining } from './dining';
import { prussianKeys } from '../shared/prussian-three-axle';
import { salonKeys } from './oldenburg-coaches';
import { elExpressKeys, badExpressKeys } from '../shared/bad-express';
import { oldSetup, oldDefaults, describeOldenburg } from './oldenburg-coaches';
const badSetup = () =>
  ciwlSetup() ||
  diningSetup() ||
  oldSetup() ||
  elSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'bad-schnellzug');
import { saxSetup, saxDefaults } from './sax-express-preview';
import {
  localSetup,
  summerSetup,
  mixedSetup,
  swabianSetup,
  americanSetup,
  earlySetup,
  badenSetup,
  baden11Setup,
  baden90Setup,
  badenCiSetup,
  cidSetup,
  badenFourSetup,
  baden99Setup,
  badenWideSetup,
  prSeriesSetup,
  prComparison,
  prLongSetup,
  prExtraSetup,
  pr86Setup,
  olderSetup,
  packSetup,
  gwlSetup,
  localDefaults,
  localZoom,
  describeLocal,
} from './asset-lab-local';
import { baySetup, bayDefaults, bayDescription } from './asset-lab-bay-express';
import { pwViewAngle } from './asset-lab-pw';
import { expressVariantLabel } from '../rendering/express-coach-spec';
import { labExpressBogie } from './asset-lab-express-bogie';
import { Container } from '../rendering/scene';
import {
  createAnimatedExpress,
  updateExpressMotion,
} from '../rendering/express-coach-animation';
import { expressPreviewMotion } from './asset-lab-express-preview';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';
import type { ExpressModel } from '../rendering/express-coach-spec';
export const expressSetup = () =>
  schwerinSetup() ||
  badSetup() ||
  !!saxSetup() ||
  localSetup() ||
  baySetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'express');
export function expressCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    expressVariants.flatMap((variant) =>
      expressViews().map((view) => [
        `express:${variant}:${view}`,
        {
          label: `${expressVariantLabel(variant)} · ${view}`,
          prefix: 'DZ',
          category: 'vehicle',
          object: { type: 'expressCoach', variant: variant + ':' + view },
        },
      ]),
    ),
  );
}
const AB_ASSETS: LabAsset[] = [
  {
    id: 'A01',
    kind: 'express:ab4u:model',
    x: -12,
    y: -29,
    angle: Math.PI / 12,
  },
  { id: 'A02', kind: 'express:ab4u:side', x: 12, y: -29, angle: 0 },
];
const B4_ASSETS: LabAsset[] = [
  {
    id: 'B4-01',
    kind: 'express:b4u:model',
    x: -12,
    y: -37,
    angle: Math.PI / 12,
  },
  { id: 'B4-02', kind: 'express:b4u:side', x: 12, y: -37, angle: 0 },
];
const AB6_ASSETS: LabAsset[] = [
  {
    id: 'A6-01',
    kind: 'express:ab6u:model',
    x: 36,
    y: -24,
    angle: Math.PI / 12,
  },
  { id: 'A6-02', kind: 'express:ab6u:opposite', x: 36, y: -11, angle: 0 },
];
const WL6_ASSETS: LabAsset[] = [
  {
    id: 'W6-01',
    kind: 'express:wl6u:model',
    x: 36,
    y: 1,
    angle: Math.PI / 12,
  },
  { id: 'W6-02', kind: 'express:wl6u:opposite', x: 36, y: 13, angle: 0 },
];
const DEFAULT_ASSETS: LabAsset[] = [
  ...WL6_ASSETS,
  ...AB6_ASSETS,
  ...AB_ASSETS,
  ...B4_ASSETS,
  {
    id: 'C01',
    kind: 'express:c4u:model',
    x: -12,
    y: -12,
    angle: Math.PI / 12,
  },
  {
    id: 'B01',
    kind: 'express:bc4u:model',
    x: 12,
    y: -12,
    angle: (Math.PI * 13) / 12,
  },
  { id: 'C02', kind: 'express:c4u:side', x: -12, y: -3, angle: 0 },
  { id: 'B02', kind: 'express:bc4u:side', x: 12, y: -3, angle: 0 },
  { id: 'C03', kind: 'express:c4u:front', x: -8, y: 7, angle: 0 },
  { id: 'B03', kind: 'express:bc4u:rear', x: 0, y: 7, angle: 0 },
  {
    id: 'C04',
    kind: 'express:c4u:turned',
    x: -12,
    y: 17,
    angle: Math.PI / 12,
  },
  {
    id: 'B04',
    kind: 'express:bc4u:turned',
    x: 12,
    y: 17,
    angle: Math.PI / 12,
  },
  {
    id: 'C05',
    kind: 'express:c4u:fittings',
    x: -12,
    y: -20,
    angle: Math.PI / 12,
  },
  {
    id: 'B05',
    kind: 'express:bc4u:passengers',
    x: 12,
    y: -20,
    angle: Math.PI / 12,
  },
  { id: 'C06', kind: 'express:c4u:bogie-side', x: -4, y: -6, angle: 0 },
  { id: 'B06', kind: 'express:bc4u:bogie', x: 4, y: -6, angle: Math.PI / 6 },
  { id: 'REF', kind: 'interlocking', x: 12, y: 7, angle: 0 },
  { id: 'C3', kind: 'coach-model:c3', x: 0, y: 25, angle: 0 },
];
export function expressComparisons(assets: LabAsset[]) {
  if (badSetup() || !expressSetup() || saxSetup() || baySetup() || localSetup())
    return assets;
  const additions = [AB_ASSETS, B4_ASSETS, AB6_ASSETS, WL6_ASSETS].flatMap(
    (group) => {
      const variant = group[0].kind.split(':')[1];
      return assets.some((a) => a.kind.startsWith(`express:${variant}:`))
        ? []
        : group.filter((a) => !assets.some((b) => b.id === a.id));
    },
  );
  return assets.length + additions.length > 24
    ? assets
    : [...assets, ...additions.map((a) => ({ ...a }))];
}
export function expressDefaults() {
  if (ciwlSetup()) return ciwlDefaults();
  if (schwerinSetup()) return schwerinDefaults();
  if (diningSetup()) return diningDefaults();
  if (oldSetup()) return oldDefaults();
  if (badSetup())
    return (elSetup() ? elExpressKeys : badExpressKeys).flatMap((v, i) =>
      ['side', 'opposite', 'model'].map((view, j) => ({
        id: v + '-' + view,
        kind: 'express:' + v + ':' + view,
        x: j === 2 ? 11 : -11,
        y: (i - (elSetup() ? 0.5 : 1)) * 11 + (j === 2 ? 0 : j * 5.4 - 2.7),
        angle: j === 2 ? Math.PI / 12 : 0,
      })),
    );
  if (saxSetup()) return saxDefaults();
  if (localSetup()) return localDefaults();
  if (baySetup()) return bayDefaults();
  return DEFAULT_ASSETS.map((a) => ({ ...a }));
}
export function drawLabExpress(
  view: LabView,
  asset: LabAsset,
  state: LabState,
) {
  if (restoreNature(view, asset)) {
    animate(view, asset, state);
    return;
  }
  const car = labCar(view, asset);
  car.position.set(asset.x, asset.y);
  view.cars.addChild(car);
  view.hits.set(asset.id, car);
  retainNature(view, asset, car);
  animate(view, asset, state);
}
const viewAngles: Record<string, number> = {
  side: 0,
  opposite: Math.PI,
  front: -Math.PI / 2,
  rear: Math.PI / 2,
};
function labCar(view: LabView, asset: LabAsset) {
  const [, variant, mode] = asset.kind.split(':');
  if (mode.startsWith('bogie')) return labExpressBogie(view, asset);
  const side = ['side', 'opposite', 'front', 'rear'].includes(mode);
  const angle = viewAngles[mode] ?? asset.angle;
  const car = new Container({ label: 'express-coach-lab' });
  car.addChild(
    comparisonTrack(
      angle,
      side,
      ['front', 'rear'].includes(mode) ? 1.8 : variant === 'mffed3i' ? 7 : 10.6,
    ),
    createAnimatedExpress(
      variant as ExpressModel,
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      mode === 'turned' ? [-0.12, 0.12] : [0, 0],
      mode === 'fittings' || mode === 'passengers' ? mode : 'none',
    ),
  );
  return car;
}
export function expressZoom() {
  if (localSetup()) return localZoom();
  const host = document.querySelector('#viewport')!;
  if (schwerinSetup())
    return Math.min(
      (host.clientWidth - 48) / 45,
      (host.clientHeight - 45) / 31,
    );
  if (badSetup())
    return Math.min(
      (host.clientWidth - 48) / 45,
      (host.clientHeight - 45) / 34,
    );
  if (saxSetup())
    return Math.min(
      (host.clientWidth - 48) / 25,
      (host.clientHeight - 50) / 27,
    );
  if (baySetup())
    return Math.min(
      (host.clientWidth - 60) / 45,
      (host.clientHeight - 70) / 40,
    );
  return Math.min((host.clientWidth - 60) / 48, (host.clientHeight - 70) / 73);
}
export function describeExpress() {
  if (ciwlSetup()) return describeCiwl();
  if (schwerinSetup()) return describeSchwerin();
  if (diningSetup()) return describeDining();
  if (oldSetup()) return describeOldenburg();
  if (localSetup()) return describeLocal();
  if (!expressSetup()) return;
  const key = saxSetup();
  if (key) {
    document.querySelector('.toolbar > span')!.textContent =
      expressVariantLabel(key) + ' · ' + saxDefaults()[0].id.split('-')[0];
    return;
  }
  if (elSetup() || badSetup()) return describeRegional(elSetup());
  if (baySetup()) return bayDescription();
  document.querySelector('.toolbar > span')!.textContent =
    'Preußische D-Zugwagen · C4ü / B4ü / BC4ü / AB4ü / AB6ü / WL6ü · Baukastenentwurf';
  document.querySelector('footer')!.textContent =
    'B4-01/B4-02: B4ü · II. Klasse · A01/A02: grüner AB4ü · Schräg-/Seitenansicht · C06/B06: Drehgestelle einzeln · C05: Rangierer und Schlusszeichen · B05: offene Sitzprobe · C01/B01: beide Ausrichtungen · C02/B02: Seiten · C03/B03: Übergänge · C04/B04: ausgeschwenkte Drehgestelle · Animationstest: Türen beider Seiten · Katalog: fittings (Rangierer/Schlusszeichen), passengers (offene Sitzprobe) · Anker und Maße einschalten · REF Stellwerk und C3 im selben Maßstab · 19,775 m Arbeitslänge, weitere Maße als Annahmen dokumentiert. Nur Entwurf; keine Tests und kein Push vor Abnahme.';
}
function animate(view: LabView, asset: LabAsset, state: LabState) {
  const car = view.hits.get(asset.id)!;
  updateExpressMotion(
    car.children[1] as Container,
    expressPreviewMotion(
      { ...asset, angle: pwViewAngle(asset.kind.split(':')[2], asset.angle) },
      state,
    ),
  );
}
export function expressKey() {
  if (schwerinSetup()) return 'ironjunction.assetLab.schwerin.v3';
  if (diningSetup() || oldSetup() || ciwlSetup()) return studyKey();
  if (saxSetup()) return 'ironjunction.assetLab.' + saxSetup() + '.v1';
  return regionalExpressKey();
}
function regionalExpressKey() {
  if (gwlSetup()) return 'ironjunction.assetLab.bay-gwl.v1';
  if (packSetup()) return 'ironjunction.assetLab.bay-pack.v2';
  const comparison = prComparison();
  if (comparison) return 'ironjunction.assetLab.' + comparison.id + '.v1';
  if (prSeriesSetup()) return 'ironjunction.assetLab.pr-serien.v5';
  if (prLongSetup()) return 'ironjunction.assetLab.pr-84.v2';
  if (prExtraSetup()) return 'ironjunction.assetLab.pr-86b.v1';
  if (pr86Setup()) return 'ironjunction.assetLab.pr-86.v1';
  if (badenWideSetup()) return 'ironjunction.assetLab.bad-02.v1';
  if (baden99Setup()) return 'ironjunction.assetLab.bad-99.v1';
  if (badenFourSetup()) return 'ironjunction.assetLab.bad-vier.v2';
  if (mixedSetup()) return 'ironjunction.assetLab.baywechsel.v1';
  if (summerSetup()) return summerKey();
  if (cidSetup()) return 'ironjunction.assetLab.bad-87.v1';
  if (badenCiSetup()) return 'ironjunction.assetLab.bad-ci.v1';
  if (baden90Setup()) return 'ironjunction.assetLab.bad-95.v1';
  if (baden11Setup()) return 'ironjunction.assetLab.bad-11.v1';
  if (badenSetup()) return 'ironjunction.assetLab.bad-lokal.v1';
  if (earlySetup()) return 'ironjunction.assetLab.wue-abc.v2';
  if (americanSetup()) return 'ironjunction.assetLab.wue99.v2';
  if (olderSetup()) return 'ironjunction.assetLab.wue-alt.v1';
  if (swabianSetup()) return 'ironjunction.assetLab.wue08.v1';
  if (localSetup()) return 'ironjunction.assetLab.bay-lokal.v2';
  if (elSetup()) return 'ironjunction.assetLab.el-express.v1';
  if (badSetup()) return 'ironjunction.assetLab.bad-express.v2';
  return baySetup()
    ? 'ironjunction.assetLab.bay-ab.v7'
    : 'ironjunction.assetLab.express.v1';
}
const expressVariants = [
  'mffed3i',
  'c4u',
  'bc4u',
  'ab4u',
  'ab6u',
  'wl6u',
  ...diningKeys,
  ...ciwlKeys,
  'b4u',
  'bay01',
  'bay08',
  'bay11',
  ...badExpressKeys,
  ...elExpressKeys,
  'oldABC',
  ...salonKeys,
  'sax09',
  'sax10',
  'sax503',
  'sax250',
  'sax1808',
  'sax64',
  'sax1047',
  'sax24',
  'sax959',
  'sax961',
  'sax122',
  'bay1270',
  ...prussianKeys,
] as const;
function summerKey() {
  return (
    'ironjunction.assetLab.' +
    new URLSearchParams(location.search).get('setup') +
    '.v1'
  );
}

function studyKey() {
  return ciwlSetup()
    ? 'ironjunction.assetLab.ciwl.v1'
    : diningSetup()
      ? 'ironjunction.assetLab.dining.v1'
      : summerKey();
}
