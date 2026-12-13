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

export const ab4Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'ab4';
export const ccSetup = () =>
  typeof location !== 'undefined' &&
  ['cc', 'ab4'].includes(
    new URLSearchParams(location.search).get('setup') ?? '',
  );
export function ccCatalogue(): Record<string, Definition> {
  const entries = Object.entries(CC_VARIANTS).flatMap(([variant, v]) =>
    ['model', 'side', 'opposite'].map((view) => [
      'cc:' + variant + ':' + view,
      {
        label:
          v.label +
          ' · Vierachser · ' +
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
function ccPrototype(variant: CcVariant) {
  return wagonVehicle(
    wagonClasses.find(
      (c) => c.key === (variant === 'abcc' ? 'abc4' : variant),
    )!,
    { id: 'lab-cc', number: 'CC · Grafikprobe', owner: 'Grafikvorschau' },
  );
}
export function ccDefaults(): LabAsset[] {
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
export function describeCc() {
  if (!ccSetup()) return;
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
