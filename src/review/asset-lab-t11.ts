import { drawT11MotionLabels } from './asset-lab-t11-motion-labels';
import { updateT11Animation } from '../rendering/t11-animation';
import { t11PreviewMotion } from './asset-lab-t11-preview';
import { Container } from '../rendering/scene';
import { createT11 } from '../rendering/t11-drawing';
import { T11 } from '../rendering/t11-spec';
import { serviceLocomotive, serviceLines } from '../simulation/train-services';
import { initialFleet } from '../simulation/world-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

export const t11Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't11';
export const t11Zoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 50) / 43,
    (document.querySelector('#viewport')!.clientHeight - 45) / 31,
  );
export function t11Catalogue(): Record<string, Definition> {
  const variants = {
    model: 'Kartenansicht',
    side: 'Seitenansicht',
    front: 'Frontansicht',
    rear: 'Rückansicht',
    chassis: 'Fahrwerk und Heusinger-Steuerung',
  };
  return Object.fromEntries(
    Object.entries(variants).map(([variant, label]) => [
      `t11-model:${variant}`,
      {
        label: `T11 · Baukastenentwurf · ${label}`,
        prefix: 'T11-',
        category: 'vehicle',
        object: { type: 't11', variant },
        vehicle: () =>
          serviceLocomotive(initialFleet(), serviceLines.passenger),
      },
    ]),
  );
}
export function t11Defaults(): LabAsset[] {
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
  return { side, angle };
}
export function drawLabT11(view: LabView, asset: LabAsset, state: LabState) {
  drawT11MotionLabels(view, asset, state);
  if (restoreNature(view, asset)) {
    updateT11Animation(
      view.hits.get(asset.id)!.children[1] as Container,
      t11PreviewMotion(asset, state),
    );
    return;
  }
  const { side, angle } = labT11View(asset),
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
    ),
  );
  retainT11(view, asset, object);
  updateT11Animation(
    object.children[1] as Container,
    t11PreviewMotion(asset, state),
  );
}
function retainT11(view: LabView, asset: LabAsset, object: Container) {
  object.boundsArea = object.getLocalBounds().rectangle.clone();
  object.position.set(asset.x, asset.y);
  object.label = `vehicle:${asset.kind}:draft`;
  view.cars.addChild(object);
  view.hits.set(asset.id, object);
  retainNature(view, asset, object);
}
export function describeT11() {
  if (!t11Setup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    `T11 · animierter Baukastenentwurf · ${T11.length.toLocaleString('de-DE')} m · 1 Vorlaufachse + 3 Kuppelachsen`;
  document.querySelector('footer')!.textContent =
    'A01/B01: Kartenansicht in beiden Ausrichtungen · A02/B02: Seitenansicht · F01/R01: Front/Rückwand · C01: eigenes Fahrwerk und Heusinger-Steuerung · T03: abgenommene T3 · P01: C3-Abteilwagen · S01: Stellwerk. Alles im gemeinsamen Maßstab. Fahrwerk vorwärts/rückwärts und Klappen im Animationstest; Prototyp zur Abnahme, ohne Rauch. Wasser-, Kohle-, Licht-, Kupplungs- und Personalanker sind vorläufig.';
}
