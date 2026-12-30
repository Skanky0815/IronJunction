import { ccPreview } from './bcc-preview';
import { saxTwoPreview } from './sax-two-preview';
import { saxTwo } from '../rendering/cc-spec';
import {
  saxC13Preview,
  saxAB97Preview,
  saxBC97Preview,
  saxABPreview,
  saxBCPreview,
  saxC4Preview,
  saxOnePreview,
} from './sax-c4-preview';
import { Graphics } from '../rendering/scene';
import { paintCcTrack } from './asset-lab-cc-track';
import { Container } from '../rendering/scene';
import {
  createCc,
  updateCcBogies,
  updateCcMotion,
} from '../rendering/cc-drawing';
import { CC_VARIANTS } from '../rendering/cc-spec';
import type { CcVariant } from '../rendering/cc-spec';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import {
  ccPreviewMotion,
  ccPreviewVehicleMotion,
} from './asset-lab-cc-preview';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

const pr18Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'pr-abteil18';
const cc12Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'pr-cc12';
const lateCcSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'pr-cc04';
const bccSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'pr-bcc';
const sax95Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'sax95';
const saxAB97Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxab97';
const saxBC97Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxbc97';
const saxC13Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxc13';
const saxABSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxab';
export const saxC4Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'sax3322';
export const ab4Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'ab4';
export const ccSetup = () =>
  typeof location !== 'undefined' &&
  [
    'cc',
    'ab4',
    'pr-abteil18',
    'pr-cc12',
    'pr-cc04',
    'pr-bcc',
    'sax3322',
    'saxab',
    'saxc13',
    'saxbc97',
    'saxab97',
    'sax95',
  ].includes(new URLSearchParams(location.search).get('setup') ?? '');
export function ccCatalogue(): Record<string, Definition> {
  const entries = Object.entries(CC_VARIANTS).flatMap(([variant, v]) =>
    ['model', 'side', 'opposite'].map((view) => [
      'cc:' + variant + ':' + view,
      {
        label:
          v.label +
          (saxTwo(variant as CcVariant)
            ? ' · Zweiachser · '
            : ' · Vierachser · ') +
          { model: 'Modell', side: 'Seitenansicht', opposite: 'Gegenseite' }[
            view
          ],
        prefix: 'CC',
        category: 'vehicle',
        object: { type: 'cc', variant: variant + ':' + view },
        vehicle: () => ccPrototype(variant as CcVariant),
      },
    ]),
  );
  return {
    ...Object.fromEntries(entries),
    'cc:bogie': {
      label: 'Drehgestell · preußischer Abteilwagen · einzeln',
      prefix: 'DG',
      category: 'scenery',
      object: { type: 'cc', variant: 'bogie' },
    },
  };
}
export function ccStorage() {
  if (pr18Setup()) return 'ironjunction.assetLab.pr-abteil18.v1';
  if (cc12Setup()) return 'ironjunction.assetLab.pr-cc12.v1';
  if (lateCcSetup()) return 'ironjunction.assetLab.pr-cc04.v1';
  if (bccSetup()) return 'ironjunction.assetLab.pr-bcc.v1';
  if (sax95Setup()) return 'ironjunction.assetLab.sax95.v1';
  return (
    'ironjunction.assetLab.' +
    (saxAB97Setup()
      ? 'saxab97'
      : saxBC97Setup()
        ? 'saxbc97'
        : saxC13Setup()
          ? 'saxc13'
          : saxABSetup()
            ? 'saxab'
            : saxC4Setup()
              ? 'sax-cc-trio'
              : ab4Setup()
                ? 'ab4'
                : 'cc') +
    '.v1'
  );
}
function ccPrototype(variant: CcVariant): ReturnType<typeof wagonVehicle> {
  if (variant === 'bb18' || variant === 'cc18') return ccPreview(variant);
  if (variant === 'cc12' || variant === 'cc12a') return ccPreview(variant);
  if (variant === 'cc04' || variant === 'cc06') return ccPreview(variant);
  if (variant === 'bcc05' || variant === 'bcc07') return ccPreview(variant);
  if (saxTwo(variant)) return saxTwoPreview(variant);
  if (variant === 'saxC13') return saxC13Preview();
  if (variant === 'saxAB97') return saxAB97Preview();
  if (variant === 'saxBC97') return saxBC97Preview();
  if (variant === 'saxAB') return saxABPreview();
  if (variant === 'saxBC') return saxBCPreview();
  if (variant === 'saxOne') return saxOnePreview();
  if (variant === 'sax3322') return saxC4Preview();
  return wagonVehicle(
    wagonClasses.find(
      (c) => c.key === (variant === 'abcc' ? 'abc4' : variant),
    )!,
    { id: 'lab-cc', number: 'CC · Grafikprobe', owner: 'Grafikvorschau' },
  );
}
function comparisonDefaults(
  id: string,
  variant: CcVariant,
  comparison: CcVariant,
) {
  return ab4Defaults().map((a) => ({
    ...a,
    id: a.id.replace('AB4', id),
    kind:
      a.id === 'CC'
        ? 'cc:' + comparison + ':model'
        : a.kind.replace('cc:ab4:', 'cc:' + variant + ':'),
  }));
}
function lateCcDefaults() {
  return (
    pr18Setup()
      ? comparisonDefaults('BB18', 'bb18', 'cc18')
      : cc12Setup()
        ? comparisonDefaults('CC12', 'cc12', 'cc12a')
        : comparisonDefaults('CC04', 'cc04', 'cc06')
  ).map((a) => (a.id === 'REF' ? { ...a, x: 15 } : a));
}
export function ccDefaults(): LabAsset[] {
  if (lateCcSetup() || cc12Setup() || pr18Setup()) return lateCcDefaults();
  if (bccSetup()) return comparisonDefaults('BCC05', 'bcc05', 'bcc07');
  if (sax95Setup()) return comparisonDefaults('1785', 'saxC95', 'saxBC01');
  if (saxAB97Setup()) return comparisonDefaults('101', 'saxAB97', 'saxBC97');
  if (saxBC97Setup()) return comparisonDefaults('1101', 'saxBC97', 'saxBC');
  if (saxC13Setup()) return comparisonDefaults('3501', 'saxC13', 'saxAB');
  if (saxABSetup()) return comparisonDefaults('ABB', 'saxAB', 'saxBC');
  if (saxC4Setup())
    return [
      ...comparisonDefaults('3322', 'sax3322', 'saxOne'),
      { id: 'BCC', kind: 'cc:saxBC:model', x: 0, y: -19, angle: Math.PI / 12 },
    ];
  if (ab4Setup()) return ab4Defaults();
  return [
    { id: 'CC1', kind: 'cc:cc:model', x: 0, y: -11, angle: Math.PI / 12 },
    { id: 'AB1', kind: 'cc:abcc:model', x: 0, y: -3, angle: Math.PI / 12 },
    { id: 'CC2', kind: 'cc:cc:side', x: -7, y: 4, angle: 0 },
    ccSideComparison(),
    { id: 'AB2', kind: 'cc:abcc:side', x: 0, y: 10, angle: 0 },
    { id: 'DG1', kind: 'cc:bogie', x: -12, y: 17, angle: Math.PI / 9 },
    { id: 'C3', kind: 'coach-model:c3', x: -2, y: 18, angle: Math.PI / 12 },
    { id: 'REF', kind: 'interlocking', x: 12, y: 18, angle: 0 },
  ];
}
function ab4Defaults(): LabAsset[] {
  return [
    { id: 'AB4', kind: 'cc:ab4:model', x: 0, y: -11, angle: Math.PI / 12 },
    { id: 'AB4-SIDE', kind: 'cc:ab4:side', x: 0, y: -3, angle: 0 },
    { id: 'AB4-REVERSE', kind: 'cc:ab4:opposite', x: 0, y: 4, angle: 0 },
    { id: 'CC', kind: 'cc:cc:model', x: 0, y: 12, angle: Math.PI / 12 },
    { id: 'REF', kind: 'interlocking', x: 12, y: 18, angle: 0 },
  ];
}
export const ccZoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 50) / 38,
    (document.querySelector('#viewport')!.clientHeight - 60) / 40,
  );
export function drawLabCc(view: LabView, asset: LabAsset, state: LabState) {
  ensureCc(view, asset);
  const motion = ccPreviewMotion(asset, state);
  const track = view.hits.get(asset.id)!.children[0] as Graphics;
  const mode = asset.kind.split(':')[2],
    side = mode === 'side' || mode === 'opposite';
  const angle = mode === 'opposite' ? Math.PI : side ? 0 : asset.angle;
  paintCcTrack(
    track,
    angle,
    motion,
    side,
    asset.kind === 'cc:bogie',
    asset.kind === 'cc:bogie' ? 'cc' : (asset.kind.split(':')[1] as CcVariant),
  );
  updateCcBogies(
    view.hits.get(asset.id)!.children[1] as Container,
    motion,
    asset.kind === 'cc:bogie',
  );
  if (asset.kind !== 'cc:bogie')
    updateCcMotion(
      view.hits.get(asset.id)!.children[1] as Container,
      ccPreviewVehicleMotion(asset, state),
    );
  if (asset.id === state.selected)
    document.documentElement.dataset.ccBogies = JSON.stringify(motion);
}
function describeComparison(title: string, details: string) {
  document.querySelector('.toolbar > span')!.textContent = title;
  document.querySelector('footer')!.textContent = details;
}
const descriptions = [
  [
    pr18Setup,
    'BB und CC · Preußen 1920',
    '19,20 m · B4 Pr 18 mit sieben Abteilen II. Klasse und C4 Pr 18 mit neun Abteilen III. Klasse',
  ],
  [
    cc12Setup,
    'CC pr 12 und pr 12a · III. Klasse',
    'Ib 4a II und III · 18,62 m · vier Aborte · Drehgestelle mit 2,15 m Achsstand',
  ],
  [
    lateCcSetup,
    'Preußische CC · III. Klasse',
    'Ib 4 · 18,55 m · Ib 4a · 18,62 m · jeweils neun Abteile und fünf Aborte',
  ],
  [
    bccSetup,
    'Preußische BCC · II./III. Klasse',
    'Ib 3 von 1905 · 18,55 m · Ib 3a von 1907 · 18,73 m · jeweils neun Abteile und drei Aborte',
  ],
  [
    sax95Setup,
    'C Sa 95 und BC 1189',
    'Sachsen · fünf Abteile · 5,50 m Achsstand · C 1785 und BC 1189 ohne Bremserhaus',
  ],
  [
    saxAB97Setup,
    'ABB · B4 Sa 97',
    'Sachsen · 16,01 m · ein Abteil I. und fünf II. Klasse · BCC von 1897 zum Vergleich',
  ],
  [
    saxBC97Setup,
    'BCC · BC4 Sa 97',
    'Sachsen · 17,83 m · drei Abteile II. und fünf III. Klasse · BCC von 1913 zum Vergleich',
  ],
  [
    saxC13Setup,
    'CC · C4 Sa 13',
    'Sachsen · 18,37 m · neun Abteile III. Klasse · ABB zum Vergleich',
  ],
  [
    saxABSetup,
    'ABB · B4 Sa 11',
    'Sachsen · 20,33 m · zwei Abteile I. und sechs Abteile II. Klasse · BCC zum Vergleich',
  ],
  [
    saxC4Setup,
    'C4 Sa 11 und BC4 Sa 13',
    'Sachsen · zwei C4 Sa 11 und ein BCC mit II. und III. Klasse',
  ],
] as const;
export function describeCc() {
  if (!ccSetup()) return;
  for (const [active, title, details] of descriptions)
    if (active()) return describeComparison(title, details);
  document.querySelector('.toolbar > span')!.textContent =
    'CC, ABC4 und AB4 · vierachsige Abteilwagen · getrennt drehbare Drehgestelle';
  document.querySelector('footer')!.textContent = ab4Setup()
    ? 'AB4 nach D.I.21: 18,55 m über Puffer, sieben Abteile I./II. Klasse und drei Aborte. CC und Stellwerk zum Vergleich. Drehzapfenabstand 12,25 m, Achsstand 2,50 m. Reine Grafikprobe.'
    : 'CC / ABC4: 18,55 m über Puffer · Drehzapfenabstand 12,25 m · Drehgestellachsstand 2,50 m · CC mit 9 Abteilen und 2 Aborten, ABC4 mit I./II./III. Klasse und vier Aborten · C3 direkt neben CC2 auf gleicher Schienenhöhe · Stellwerk zum Materialvergleich. Drehgestelle über Animationstest prüfen; reine Grafikprobe.';
}

function ccDrawing(view: LabView, asset: LabAsset) {
  const [, v, mode] = asset.kind.split(':'),
    bogie = v === 'bogie',
    side = mode === 'side' || mode === 'opposite';
  const angle = mode === 'opposite' ? Math.PI : side ? 0 : asset.angle;
  const car = new Container({ label: 'vehicle:' + asset.kind });
  car.addChild(new Graphics());
  car.addChild(
    createCc(
      bogie ? 'cc' : (v as CcVariant),
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      bogie,
    ),
  );
  return car;
}

function ccSideComparison(): LabAsset {
  return { id: 'C3-SIDE', kind: 'coach-side:c3', x: 10, y: 4, angle: 0 };
}
export function ccComparisons(assets: LabAsset[]) {
  if (
    !ccSetup() ||
    sax95Setup() ||
    saxAB97Setup() ||
    saxBC97Setup() ||
    saxC13Setup() ||
    saxABSetup() ||
    saxC4Setup() ||
    pr18Setup() ||
    cc12Setup() ||
    lateCcSetup() ||
    bccSetup() ||
    ab4Setup() ||
    assets.some((a) => a.id === 'C3-SIDE') ||
    assets.length >= 24
  )
    return assets;
  return [
    ...assets.map((a) =>
      a.id === 'CC2' ? { ...a, x: -7, y: 4, angle: 0 } : a,
    ),
    ccSideComparison(),
  ];
}

function ensureCc(view: LabView, asset: LabAsset) {
  if (!restoreNature(view, asset)) {
    const car = ccDrawing(view, asset);
    car.position.set(asset.x, asset.y);
    view.cars.addChild(car);
    view.hits.set(asset.id, car);
    retainNature(view, asset, car);
  }
}
