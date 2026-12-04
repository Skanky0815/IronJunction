import { updateT3Smoke } from '../rendering/t3-smoke-animation';
import { drawT3MotionLabels } from './asset-lab-t3-motion-labels';
import { updateT3Drive } from '../rendering/t3-drive-animation';
import { T3 } from '../rendering/t3-spec';
import { updateT3Hatches } from '../rendering/t3-hatch-animation';
import {
  t3PreviewMotion,
  t3PreviewRotation,
  t3PreviewSmoke,
} from './asset-lab-t3-preview';
import { createT3Wheel } from '../rendering/t3-wheel-drawing';
import type { MaterialPalette } from '../rendering/coal-materials';
import { Container } from 'pixi.js';
import { createT3 } from '../rendering/t3-drawing';
import { initialFleet } from '../simulation/world-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

export const t3Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't3';
export function t3Zoom() {
  const host = document.querySelector('#viewport')!;
  return Math.min((host.clientWidth - 40) / 40, (host.clientHeight - 40) / 24);
}
export function t3Catalogue(): Record<string, Definition> {
  return Object.fromEntries(
    ['model', 'side', 'front', 'rear', 'chassis', 'wheel', 'wheel-weight'].map(
      (variant) => [
        `t3-model:${variant}`,
        {
          label: `T3 · Baukastenentwurf · ${{ model: 'Kartenansicht', side: 'Seitenansicht', front: 'Frontansicht', rear: 'Rückansicht', chassis: 'Fahrwerk und Steuerung', wheel: 'Speichenrad ohne Gegengewicht', 'wheel-weight': 'Speichenrad mit Gegengewicht' }[variant]}`,
          prefix: 'T3-',
          category: 'vehicle',
          object: { type: 't3', variant },
          vehicle: () => ({ ...initialFleet()['lok-01'], length: T3.length }),
        },
      ],
    ),
  );
}
export function t3Defaults(): LabAsset[] {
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
  document.querySelector('.toolbar > span')!.textContent =
    `T3 · stehender Baukastenentwurf · ${T3.length.toLocaleString('de-DE', { maximumFractionDigits: 3 })} m Entwurfsmaß · 3 Kuppelachsen`;
  document.querySelector('footer')!.textContent =
    'A01 / B01 Kartenansicht in beiden Ausrichtungen · A02 / B02 Seitenansicht · F01 Front · R01 Rückwand · C01 Fahrwerk · W01 Speichenrad · W02 mit Gegengewicht · S01 Stellwerk als Materialreferenz. Seitenansicht auswählen für Gestängenamen; unter Ansicht abschaltbar. Frei drehbar. Noch kein Einbau ins Spiel, Fahrwerk, Deckel und Rauch im Animationstest · Stand, Fahrt und schwere Last · keine Tests. Füll- und Personalanker sind vorläufige Konstruktionspunkte.';
}

export function labT3View(asset: LabAsset) {
  const front = asset.kind === 't3-model:front',
    rear = asset.kind === 't3-model:rear';
  const side =
    front ||
    rear ||
    asset.kind === 't3-model:side' ||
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
  return asset.kind.startsWith('t3-model:wheel')
    ? createT3Wheel(materials, angle, asset.kind.endsWith('wheel-weight'))
    : createT3(materials, angle, side, asset.kind === 't3-model:chassis');
}

function labT3Track(asset: LabAsset, angle: number, side: boolean) {
  const half = asset.kind.startsWith('t3-model:wheel')
    ? 0.8
    : ['t3-model:front', 't3-model:rear'].includes(asset.kind)
      ? 1.8
      : 4.9;
  return comparisonTrack(angle, side, half);
}

function updateMotion(object: Container, asset: LabAsset, state: LabState) {
  updateT3Drive(object, t3PreviewRotation(asset, state));
  updateT3Hatches(object, t3PreviewMotion(asset, state));
  updateT3Smoke(object, t3PreviewSmoke(asset, state));
}
