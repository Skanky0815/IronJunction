import { regionalKey, t3Regions } from '../shared/t3-regional';
import { regionalDefaults } from './t3-regional';
import { createDriverCab } from '../rendering/t3-cab-drawing';
import { drawT3MotionLabels } from './asset-lab-t3-motion-labels';
import { updateT3Drive } from '../rendering/t3-drive-animation';
import { T3, T3_CAB } from '../rendering/t3-spec';
import { updateT3Hatches } from '../rendering/t3-hatch-animation';
import {
  t3CabPreview,
  t3PreviewMotion,
  t3PreviewRotation,
} from './asset-lab-t3-preview';
import { createT3Wheel } from '../rendering/t3-wheel-drawing';
import type { MaterialPalette } from '../rendering/coal-materials';
import { Container } from '../rendering/scene';
import { createT3 } from '../rendering/t3-drawing';
import { sampleFleet } from '../test-levels/sample-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

export const regionalSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't3-regional';
export const t3Setup = () =>
  regionalSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 't3');
export function t3Zoom() {
  const host = document.querySelector('#viewport')!;
  if (regionalSetup())
    return Math.min(
      (host.clientWidth - 40) / 54,
      (host.clientHeight - 32) / 30,
    );
  return Math.min((host.clientWidth - 40) / 40, (host.clientHeight - 40) / 24);
}
export function t3Catalogue(): Record<string, Definition> {
  return Object.fromEntries(
    [
      'model',
      'cab',
      'side',
      'front',
      'rear',
      'chassis',
      'wheel',
      'wheel-weight',
    ].map((variant) => [
      `t3-model:${variant}`,
      {
        label: `T3 · Baukastenentwurf · ${{ model: 'Kartenansicht', cab: 'Führerstand · Armaturen', side: 'Seitenansicht', front: 'Frontansicht', rear: 'Rückansicht', chassis: 'Fahrwerk und Steuerung', wheel: 'Speichenrad ohne Gegengewicht', 'wheel-weight': 'Speichenrad mit Gegengewicht' }[variant]}`,
        prefix: 'T3-',
        category: 'vehicle',
        object: { type: 't3', variant },
        vehicle: () => ({ ...sampleFleet()['lok-01'], length: T3.length }),
      },
    ]),
  );
}
export function t3Defaults(): LabAsset[] {
  if (regionalSetup()) return regionalDefaults();
  return [
    { id: 'A01', kind: 't3-model:model', x: -12, y: -6, angle: Math.PI / 9 },
    { id: 'A02', kind: 't3-model:side', x: 0, y: -6, angle: 0 },
    {
      id: 'B01',
      kind: 't3-model:model',
      x: -12,
      y: 1,
      angle: (Math.PI * 10) / 9,
    },
    { id: 'B02', kind: 't3-model:side', x: 0, y: 1, angle: Math.PI },
    { id: 'F01', kind: 't3-model:front', x: 11, y: -6, angle: Math.PI / 2 },
    { id: 'R01', kind: 't3-model:rear', x: 11, y: 1, angle: -Math.PI / 2 },
    { id: 'C01', kind: 't3-model:chassis', x: -12, y: 8, angle: Math.PI / 9 },
    { id: 'W01', kind: 't3-model:wheel', x: 9.5, y: 8, angle: 0 },
    { id: 'W02', kind: 't3-model:wheel-weight', x: 12, y: 8, angle: 0 },
    { id: 'K01', kind: 't3-model:cab', x: -6, y: 7, angle: -Math.PI / 2 },
    { id: 'K02', kind: 't3-model:cab', x: -6, y: 11, angle: Math.PI / 2 },
    { id: 'S01', kind: 'interlocking', x: 2, y: 8, angle: 0 },
  ];
}
export function drawLabT3(view: LabView, asset: LabAsset, state: LabState) {
  drawT3MotionLabels(view, asset, state);
  if (restoreNature(view, asset)) {
    updateMotion(
      view.hits.get(asset.id)!.children[1] as Container,
      asset,
      state,
    );
    return;
  }
  const { side, angle } = labT3View(asset);
  const object = new Container();
  object.addChild(
    labT3Track(asset, angle, side),
    labT3Drawing(
      { ...view.coalMaterials, ...view.platformMaterials },
      asset,
      angle,
      side,
    ),
  );
  object.boundsArea = object.getLocalBounds().rectangle.clone();
  object.position.set(asset.x, asset.y);
  object.label = `vehicle:${asset.kind}:draft`;
  view.cars.addChild(object);
  view.hits.set(asset.id, object);
  retainNature(view, asset, object);
  updateMotion(object.children[1] as Container, asset, state);
}
export function describeT3() {
  if (!t3Setup()) return;
  if (regionalSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'T 3 · Mecklenburg und Oldenburg · 8,30 m';
    document.querySelector('footer')!.textContent =
      'Von oben nach unten · 555 Regleraufsatz · 597 Allan · 595 Heusinger · 123 Specht mit Heberleinbremse · 196 Hänfling für den Rangierdienst';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    `T3 · stehender Baukastenentwurf · ${T3.length.toLocaleString('de-DE', { maximumFractionDigits: 3 })} m Entwurfsmaß · 3 Kuppelachsen`;
  document.querySelector('footer')!.textContent =
    'A01 / B01 Kartenansicht in beiden Ausrichtungen · A02 / B02 Seitenansicht · F01 Front · R01 Rückwand · C01 Fahrwerk · W01 Speichenrad · W02 mit Gegengewicht · K01 / K02 Führerstand · S01 Stellwerk als Materialreferenz. Seitenansicht auswählen für Gestängenamen; unter Ansicht abschaltbar. Frei drehbar. Fahrwerk und Deckel im Animationstest · gemeinsam mit dem Spielmodell · ohne Rauch. Füll- und Personalanker sind vorläufige Konstruktionspunkte.';
}

export function labT3View(asset: LabAsset) {
  const front = asset.kind === 't3-model:front',
    rear = asset.kind === 't3-model:rear';
  const side =
    front ||
    rear ||
    asset.kind.endsWith(':side') ||
    asset.kind === 't3-model:chassis' ||
    asset.kind.startsWith('t3-model:wheel');
  const angle =
    front || rear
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

function labT3Drawing(
  materials: MaterialPalette,
  asset: LabAsset,
  angle: number,
  side: boolean,
) {
  const key = regionalKey(asset.kind);
  if (key)
    return createT3(materials, angle, side, false, t3Regions[key].number, key);
  if (asset.kind === 't3-model:cab') {
    const cab = createDriverCab(materials);
    const offset = -T3_CAB.center - T3.center;
    cab.position.set(offset * Math.cos(angle), offset * Math.sin(angle));
    return cab;
  }
  return asset.kind.startsWith('t3-model:wheel')
    ? createT3Wheel(materials, angle, asset.kind.endsWith('wheel-weight'))
    : createT3(materials, angle, side, asset.kind === 't3-model:chassis');
}

function labT3Track(asset: LabAsset, angle: number, side: boolean) {
  if (asset.kind === 't3-model:cab') return new Container();
  const half = asset.kind.startsWith('t3-model:wheel')
    ? 0.8
    : ['t3-model:front', 't3-model:rear'].includes(asset.kind)
      ? 1.8
      : 4.9;
  return comparisonTrack(angle, side, half);
}

function updateMotion(object: Container, asset: LabAsset, state: LabState) {
  if (asset.kind === 't3-model:cab') {
    const cab = object as ReturnType<typeof createDriverCab>;
    return cab.updateCab(asset.angle, t3CabPreview(asset, state));
  }
  updateT3Drive(object, t3PreviewRotation(asset, state));
  updateT3Hatches(object, t3PreviewMotion(asset, state));
}
