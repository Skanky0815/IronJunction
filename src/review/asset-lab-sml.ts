import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { smlPreviewPhase } from './asset-lab-sml-preview';
import { updateSmlMotion } from '../rendering/sml-motion';
import { Container } from '../rendering/scene';
import { createSml } from '../rendering/sml-drawing';
import type { SmlLoad } from '../rendering/sml-model';
import { definition } from './asset-lab-catalogue';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { comparisonTrack } from './asset-lab-g10-drawing';
import {
  smlViewsSetup,
  smlCabCompareSetup,
  smlCabCompareDefaults,
  smlViewDefaults,
  smlViews,
  smlViewAngle,
} from './asset-lab-sml-views';

export const smlSetup = () =>
  typeof location !== 'undefined' &&
  ['sml', 'sml-views', 'sml-cab-compare', 'sml-militaer'].includes(
    new URLSearchParams(location.search).get('setup') ?? '',
  );
export const smlZoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 60) / 38,
    (document.querySelector('#viewport')!.clientHeight - 70) / 32,
  );
export function smlCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    [false, true].flatMap((cab) =>
      (Object.keys(LOAD_LABELS) as SmlLoad[]).flatMap((load) =>
        Object.entries(smlViews()).map(([view, label]) => [
          'sml:' + (cab ? 'cab:' : 'plain:') + load + (view ? ':' + view : ''),
          smlDefinition(cab, load, view, label),
        ]),
      ),
    ),
  );
}
const LOAD_LABELS: Record<SmlLoad, string> = {
  empty: 'leer',
  profiles: 'Stahlprofile',
  vehicles: 'Lastkraftwagen',
  machines: 'Maschinen',
  logs: 'Rundholz',
  'logs-low': 'Rundholz · Teilmenge',
  boards: 'Schnittholz',
  'boards-low': 'Schnittholz · Teilmenge',
  gun: 'Feldgeschütz',
  'gun-covered': 'Feldgeschütz verdeckt',
};

function smlDefinition(
  cab: boolean,
  load: SmlLoad,
  view: string,
  label: string,
): Definition {
  return {
    label:
      'Sml · A4-Entwurf · ' +
      (cab ? 'mit Bremserhaus · ' : '') +
      LOAD_LABELS[load] +
      label,
    prefix: 'SML',
    category: 'vehicle',
    object: {
      type: 'sml',
      variant: (cab ? 'cab:' : 'plain:') + load + ':' + view,
    },
    vehicle: () =>
      wagonVehicle(
        wagonClasses.find((c) => c.key === 'smlru')!,
        { id: 'lab-sml', number: 'Sml', owner: 'Grafikvorschau' },
        { brakeCab: cab, livery: 'standard', weathering: 0 },
      ),
  };
}
export function smlDefaults(): LabAsset[] {
  if (smlCabCompareSetup()) return smlCabCompareDefaults();
  if (smlViewsSetup()) return smlViewDefaults();
  if (militarySetup()) return militaryDefaults();
  return [
    { id: 'S01', kind: 'sml:plain:empty', x: -9, y: -8, angle: Math.PI / 10 },
    { id: 'S02', kind: 'sml:cab:empty', x: 9, y: -8, angle: Math.PI / 10 },
    { id: 'S03', kind: 'sml:plain:logs', x: -9, y: 1, angle: Math.PI / 10 },
    { id: 'S04', kind: 'sml:cab:boards', x: 9, y: 1, angle: Math.PI / 10 },
    { id: 'REF', kind: 'interlocking', x: 0, y: 13, angle: 0 },
  ];
}
const militarySetup = () =>
  new URLSearchParams(location.search).get('setup') === 'sml-militaer';

function militaryDefaults(): LabAsset[] {
  return [
    { id: 'M01', kind: 'sml:plain:gun', x: -9, y: -8, angle: Math.PI / 10 },
    {
      id: 'M02',
      kind: 'sml:plain:gun-covered',
      x: 9,
      y: -8,
      angle: Math.PI / 10,
    },
    { id: 'M03', kind: 'sml:cab:gun', x: -9, y: 1, angle: (Math.PI * 11) / 10 },
    { id: 'M04', kind: 'sml:plain:gun:side', x: 9, y: 1, angle: 0 },
    {
      id: 'M05',
      kind: 'sml:plain:gun-covered:side',
      x: 9,
      y: 9,
      angle: Math.PI,
    },
    { id: 'REF', kind: 'interlocking', x: -9, y: 12, angle: 0 },
  ];
}

export function drawLabSml(view: LabView, asset: LabAsset, state: LabState) {
  if (!restoreNature(view, asset)) {
    const car = smlLabCar(view, asset);
    car.position.set(asset.x, asset.y);
    view.cars.addChild(car);
    view.hits.set(asset.id, car);
    retainNature(view, asset, car);
  }
  updateSmlMotion(
    view.hits.get(asset.id)!.children[1] as Container,
    smlPreviewPhase(asset, state),
  );
}
function smlLabCar(view: LabView, asset: LabAsset) {
  const variant = definition(asset.kind).object!.variant;
  const orthographic = !!variant.split(':')[2];
  const angle = orthographic
    ? smlViewAngle(variant.split(':')[2], asset.angle)
    : asset.angle;
  const car = new Container();
  car.label = 'vehicle:sml:model';
  car.addChild(
    comparisonTrack(
      angle,
      orthographic,
      variant.includes('front') || variant.includes('rear') ? 1.7 : 7.5,
    ),
    createSml(
      variant.startsWith('cab'),
      variant.split(':')[1] as SmlLoad,
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      orthographic,
    ),
  );
  return car;
}

export function describeSml() {
  if (!smlSetup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    'Sml · A4-Formstudie · Kataloglängen vorläufig · 6,5 m Achsstand';
  if (smlCabCompareSetup()) {
    document.querySelector('footer')!.textContent =
      'Links Sml, rechts G10. Oben Bremserhausseite, unten Gegenseite. Gleicher Maßstab und gemeinsame Schienenhöhe, beide ohne Breitenstauchung.';
    return;
  }
  if (smlViewsSetup()) {
    document.querySelector('footer')!.textContent =
      'Links ohne, rechts mit Bremserhaus. Von oben: beide Seiten, vorn und hinten. Dieselben Bauteile wie in der Kartenansicht.';
    return;
  }
  document.querySelector('footer')!.textContent =
    'S01 leer · S02 mit Bremserhaus · S03 Rundholz · S04 Schnittholz. REF: vorhandenes Stellwerk zum Materialvergleich. Maße und Details noch nicht abgenommen.';
}
