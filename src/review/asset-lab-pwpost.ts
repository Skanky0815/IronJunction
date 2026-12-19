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
import { post4Defaults } from './asset-lab-pw4';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function postKey() {
  if (post4Setup()) return 'ironjunction.assetLab.post4u.v1';
  if (postSetup()) return 'ironjunction.assetLab.post.v2';
  return pwPostSetup() ? 'ironjunction.assetLab.pwpost.v1' : null;
}
function post4Setup() {
  return (
    typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'post4u'
  );
}
function postSetup() {
  return (
    typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'post'
  );
}
export function pwPostSetup() {
  return (
    (typeof location !== 'undefined' &&
      new URLSearchParams(location.search).get('setup') === 'pwpost') ||
    postSetup() ||
    post4Setup()
  );
}
export function pwPostCatalogue(): Record<string, Definition> {
  return { ...postalEntries('post'), ...postalEntries('pwpost') };
}
function postalEntries(key: 'post' | 'pwpost'): Record<string, Definition> {
  const post = key === 'post';
  const labels = {
    model: 'Schrägansicht',
    side: 'Seite rechts',
    opposite: 'Seite links',
    front: 'Bremserende',
    rear: 'Stirnseite',
    open: 'Posttüren offen · Pakete',
    'cab-open': 'Aufstieg · Bremserhaustür offen',
  };
  return Object.fromEntries(
    Object.entries(labels)

      .map(([variant, label]) => [
        `${key}:${variant}`,
        {
          label: `${post ? 'Post · Reichspost' : 'PwPost'} · ${label}`,
          prefix: 'POST',
          category: 'vehicle',
          object: { type: 'pwpost', variant },
          vehicle: () => postalVehicle(key),
        },
      ]),
  );
}
function postalVehicle(key: string) {
  const post = key === 'post';
  return wagonVehicle(
    wagonClasses.find((c) => c.key === key)!,
    {
      id: 'lab-' + key,
      number: post ? '1875' : 'Erfurt 2678',
      owner: 'Grafikvorschau',
    },
  );
}
export function pwPostDefaults(): LabAsset[] {
  if (post4Setup()) return post4Defaults();
  const assets = pwPostLayout();
  if (!postSetup()) return assets;
  const cab = assets.shift()!;
  return [...assets, cab].map((a) => ({
    ...a,
    kind: a.kind.replace('pwpost:', 'post:'),
  }));
}
function pwPostLayout(): LabAsset[] {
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
  return Math.min(
    (host.clientWidth - 60) / (post4Setup() ? 50 : 34),
    (host.clientHeight - 70) / 54,
  );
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
  const post = asset.kind.startsWith('post:');
  const car = new Container({
    label: post ? 'vehicle:post:lab' : 'vehicle:pwpost:lab',
  });
  const materials = { ...view.coalMaterials, ...view.platformMaterials };
  car.addChild(
    comparisonTrack(angle, side, ['front', 'rear'].includes(variant) ? 1.8 : 7),
    variant === 'model'
      ? createAnimatedPwPost(materials, angle, post)
      : createPwPost(
          materials,
          angle,
          side,
          variant === 'open' ? 1 : 0,
          variant === 'open',
          variant === 'cab-open' ? 1 : 0,
          post,
        ),
  );
  return car;
}
function animate(view: LabView, asset: LabAsset, state: LabState) {
  if (!['pwpost:model', 'post:model'].includes(asset.kind)) return;
  const car = view.hits.get(asset.id)!;
  updatePwPostMotion(
    car.children[1] as Container,
    pwPostPreviewMotion(asset, state),
  );
}
export function describePwPost() {
  if (!pwPostSetup()) return;
  if (post4Setup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Post4ü · Kaiserlich Deutsche Post · Halle 2874';
    document.querySelector('footer')!.textContent =
      'H01/H02 Radlauf und Posttüren · H03/H04 Seiten · H05/H06 Stirnseiten · H07 Pakete · REF Stellwerk';
    return;
  }
  if (postSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Post · #133 · Bahnpostwagen der Reichspost';
    document.querySelector('footer')!.textContent =
      'Entwurf · 12 m über Puffer · P01/P02 Türen, Pakete und Radlauf · P03/P04 Seiten · P05/P06 Stirnseiten · P07 Posttüren offen · P08 Bremserhaus · REF Stellwerk';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'PwPost · #132 · Entwurf nach Postwagen Erfurt 2678';
  document.querySelector('footer')!.textContent =
    'P01/P02: beide Ausrichtungen · P03/P04: Seiten · P05/P06: Stirnseiten · P07: offene Posttüren und Pakete · P08: Aufstieg und offene Bremserhaustür · 11,85 m nach Spielkatalog; Achsstand und Vorbildzuordnung sind Annahmen · Animationstest bei P01/P02 · Spieleinbau mit gemeinsamer Geometrie.';
}
