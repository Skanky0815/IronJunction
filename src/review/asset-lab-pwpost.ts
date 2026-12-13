import {
  createAnimatedPwPost,
  updatePwPostMotion,
} from '../rendering/pwpost-animation';
import { pwPostPreviewMotion } from './asset-lab-pwpost-preview';
import { Container } from '../rendering/scene';
import { createPwPost } from '../rendering/pwpost-drawing';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { pwViewAngle } from './asset-lab-pw';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function pwPostSetup() {
  return (
    typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'pwpost'
  );
}
export function pwPostCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries({
      model: 'Schrägansicht',
      side: 'Seite rechts',
      opposite: 'Seite links',
      front: 'Bremserende',
      rear: 'Stirnseite',
      open: 'Posttüren offen · Pakete',
      'cab-open': 'Aufstieg · Bremserhaustür offen',
    }).map(([variant, label]) => [
      `pwpost:${variant}`,
      {
        label: `PwPost · ${label}`,
        prefix: 'POST',
        category: 'vehicle',
        object: { type: 'pwpost', variant },
        vehicle: () =>
          wagonVehicle(
            wagonClasses.find((c) => c.key === 'pwpost')!,
            {
              id: 'lab-pwpost',
              number: 'Erfurt 2678',
              owner: 'Grafikvorschau',
            },
          ),
      },
    ]),
  );
}
export function pwPostDefaults(): LabAsset[] {
  return [
    { id: 'P08', kind: 'pwpost:cab-open', x: 0, y: -19, angle: Math.PI / 9 },
    { id: 'P01', kind: 'pwpost:model', x: -8, y: -11, angle: Math.PI / 9 },
    {
      id: 'P02',
      kind: 'pwpost:model',
      x: 8,
      y: -11,
      angle: (Math.PI * 10) / 9,
    },
    { id: 'P03', kind: 'pwpost:side', x: -8, y: -3, angle: 0 },
    { id: 'P04', kind: 'pwpost:opposite', x: 8, y: -3, angle: 0 },
    { id: 'P05', kind: 'pwpost:front', x: -8, y: 5, angle: 0 },
    { id: 'P06', kind: 'pwpost:rear', x: 0, y: 5, angle: 0 },
    { id: 'P07', kind: 'pwpost:open', x: -8, y: 13, angle: Math.PI / 12 },
    { id: 'REF', kind: 'interlocking', x: 8, y: 10, angle: 0 },
    { id: 'C3', kind: 'coach-model:c3', x: 8, y: 18, angle: 0 },
  ];
}
export function pwPostZoom() {
  const host = document.querySelector('#viewport')!;
  return Math.min((host.clientWidth - 60) / 34, (host.clientHeight - 70) / 54);
}
export function drawLabPwPost(view: LabView, asset: LabAsset, state: LabState) {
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
function labCar(view: LabView, asset: LabAsset) {
  const variant = asset.kind.split(':').at(-1)!,
    side = !['model', 'open', 'cab-open'].includes(variant);
  const angle = ['open', 'cab-open'].includes(variant)
    ? asset.angle
    : pwViewAngle(variant, asset.angle);
  const car = new Container({ label: 'vehicle:pwpost:lab' });
  car.addChild(
    comparisonTrack(angle, side, ['front', 'rear'].includes(variant) ? 1.8 : 7),
    variant === 'model'
      ? createAnimatedPwPost(
          { ...view.coalMaterials, ...view.platformMaterials },
          angle,
        )
      : createPwPost(
          { ...view.coalMaterials, ...view.platformMaterials },
          angle,
          side,
          variant === 'open' ? 1 : 0,
          variant === 'open',
          variant === 'cab-open' ? 1 : 0,
        ),
  );
  return car;
}
function animate(view: LabView, asset: LabAsset, state: LabState) {
  if (asset.kind !== 'pwpost:model') return;
  const car = view.hits.get(asset.id)!;
  updatePwPostMotion(
    car.children[1] as Container,
    pwPostPreviewMotion(asset, state),
  );
}
export function describePwPost() {
  if (!pwPostSetup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    'PwPost · #132 · Entwurf nach Postwagen Erfurt 2678';
  document.querySelector('footer')!.textContent =
    'P01/P02: beide Ausrichtungen · P03/P04: Seiten · P05/P06: Stirnseiten · P07: offene Posttüren und Pakete · P08: Aufstieg und offene Bremserhaustür · 11,85 m nach Spielkatalog; Achsstand und Vorbildzuordnung sind Annahmen · Animationstest bei P01/P02 · Spieleinbau mit gemeinsamer Geometrie.';
}
