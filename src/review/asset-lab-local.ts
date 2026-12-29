import { placedGwl, createGwl } from '../rendering/bay-gwl';
import { placedPost } from '../rendering/bay-post';
import { updateLocal } from '../rendering/bay-local-motion';
import { createPost } from '../rendering/bay-post-drawing';
import { previewLocalPost } from './asset-lab-local-post';
import { objectPreview } from './asset-lab-preview-model';
import { createLocal } from '../rendering/bay-local-drawing';
import { localCars, placedLocal, type LocalKey } from '../rendering/bay-local';
import { Container } from '../rendering/scene';

import { coachPreviewMotion } from './asset-lab-coach-preview';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawEngineAnchors } from './asset-lab-t161-anchors';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { Definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export const gwlSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'bay-gwl';
export const packSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'bay-pack';
export const americanSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'wue99';
export const olderSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'wue-alt';
export const swabianSetup = () =>
  americanSetup() ||
  olderSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'wue08');
export const localSetup = () =>
  swabianSetup() ||
  gwlSetup() ||
  packSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'bay-lokal');
const cars = Object.keys(localCars) as LocalKey[];
const modes = {
  model: 'Schrägansicht',
  side: 'Seitenansicht',
  back: 'Gegenseite',
  inside: 'Innenraum',
};
export function localCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    [...cars, 'gwl' as const, 'pwpostl' as const].flatMap((key) =>
      Object.entries(modes).map(([mode, title]) => [
        'local:' + key + ':' + mode,
        {
          label:
            (key === 'gwl'
              ? 'GwL Bay 96'
              : key === 'pwpostl'
                ? 'PwPostL Bay 06'
                : localCars[key].name) +
            ' · ' +
            title,
          prefix: 'L',
          category: 'vehicle',
          object: { type: 'local', variant: key + ':' + mode },
        },
      ]),
    ),
  );
}
function packDefaults(): LabAsset[] {
  return [
    {
      id: 'P1',
      kind: 'local:pwpostl:back',
      x: -5.2,
      y: -6.45,
      angle: Math.PI,
    },
    { id: 'P2', kind: 'local:cl06a:back', x: 5.2, y: -6.45, angle: Math.PI },
    {
      id: 'P3',
      kind: 'local:pwpostl:model',
      x: -5.2,
      y: -1,
      angle: Math.PI + 0.34,
    },
    { id: 'P4', kind: 'local:pwpostl:model', x: 5.2, y: -1, angle: 0.34 },
    { id: 'P5', kind: 'local:pwpostl:inside', x: -5.2, y: 7.4, angle: -0.23 },
    { id: 'P6', kind: 'local:pwpostl:side', x: 5.2, y: 7.4, angle: 0 },
    { id: 'REF', kind: 'interlocking', x: 15, y: 0, angle: 0 },
  ];
}
function localSelection(k: LocalKey) {
  if (americanSetup())
    return k === 'wueGep' || k === 'wueBC39' || k === 'wueC72';
  if (olderSetup()) return k === 'wueE' || k === 'wueE4';
  if (swabianSetup()) return k === 'ci05' || k === 'di08';
  return k === 'cl06a' || k === 'cl06b' || k === 'bcl05';
}
function localOffset(j: number) {
  if (americanSetup()) return (j - 1) * 15.6;
  return swabianSetup() ? (j - 0.5) * 14 : (j - 1) * 10.25;
}
export function localDefaults(): LabAsset[] {
  if (gwlSetup())
    return packDefaults().map((a) => ({
      ...a,
      kind:
        a.id === 'P2' ? 'local:pwpostl:back' : a.kind.replace('pwpostl', 'gwl'),
    }));
  if (packSetup()) return packDefaults();
  return localRows();
}
function localRows(): LabAsset[] {
  const rows = [
    ['side', -8.1, 0],
    ['model', -3.4, 0.24],
    ['back', 3.8, Math.PI],
    ['inside', 8.6, -0.18],
  ] as const;
  return [
    ...rows.flatMap(([mode, y, angle], i) =>
      cars.filter(localSelection).map((key, j) => ({
        id: 'L' + i + j,
        kind: 'local:' + key + ':' + mode,
        x: localOffset(j),
        y,
        angle,
      })),
    ),
    {
      id: 'REF',
      kind: 'interlocking',
      x: americanSetup() ? 28 : 21,
      y: -8.3,
      angle: 0,
    },
  ];
}
export function localZoom() {
  const host = document.querySelector('#viewport')!;
  if (packSetup() || gwlSetup())
    return Math.min(
      (host.clientWidth - 22) / 22,
      (host.clientHeight - 32) / 23,
    );
  return Math.min(
    (host.clientWidth - 22) / (americanSetup() ? 48 : 31),
    (host.clientHeight - 32) / 25,
  );
}
export function describeLocal() {
  if (swabianSetup()) {
    document.querySelector('.toolbar > span')!.textContent = americanSetup()
      ? 'Württemberg · BC 39, C4 72 und GEP 13'
      : olderSetup()
        ? 'Württemberg · Litera E und Umzeichnung E4'
        : 'Württemberg · Ci wü 05 und Di wü 08';
    document.querySelector('footer')!.textContent =
      'Durchgangswagen mit offenen Bühnen · Seitenansicht, Schrägansicht, Gegenseite und Innenraum.';
    return;
  }
  if (gwlSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Bayern · GwL Bay 96 · Blatt 631';
    document.querySelector('footer')!.textContent =
      'Oben links der GwL Bay 96, rechts der PwPostL Bay 06. Darunter beide Bühnen, Laderaum und Seitenansicht.';
    return;
  }
  if (packSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Bayern · PwPostL Bay 06 · Blatt 606';
    document.querySelector('footer')!.textContent =
      'Oben mit CL Bay 06a zum Vergleich. Darunter beide Stirnseiten und der Innenraum mit Postabteil an der Bühne.';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Bayern · Lokalbahn um 1910 · BCL Bay 05  |  CL Bay 06a  |  CL Bay 06b';
  document.querySelector('footer')!.textContent =
    'Von links nach rechts BCL Bay 05 (II/III), CL Bay 06a (III) und CL Bay 06b (III mit Dienstabteil). Darunter Schrägansicht, Gegenseite und Innenraum. Stellwerk rechts zum Maßvergleich.';
}
function layout(a: LabAsset) {
  const [, id, mode] = a.kind.split(':');
  const v = id as LocalKey | 'pwpostl' | 'gwl',
    flat = mode === 'side' || mode === 'back';
  const angle = flat ? (Math.cos(a.angle) < 0 ? Math.PI : 0) : a.angle;
  return { v, flat, angle, inside: mode === 'inside' };
}
export function drawLocalAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected && state.selected !== a.id) return;
  const { flat, angle, inside, v } = layout(a);
  const parts =
    v === 'gwl'
      ? placedGwl(angle, inside)
      : v === 'pwpostl'
        ? placedPost(angle, inside)
        : placedLocal(v, angle, inside);
  drawEngineAnchors(view, a, state, parts, flat);
}
export function drawLocal(view: LabView, a: LabAsset, state: LabState) {
  const { v, angle, flat, inside } = layout(a);
  if (!restoreNature(view, a)) {
    const car = new Container({ label: 'vehicle:' + a.kind });
    const materials = { ...view.coalMaterials, ...view.platformMaterials };
    const build = () =>
      v === 'gwl'
        ? createGwl(materials, angle, flat, inside)
        : v === 'pwpostl'
          ? createPost(materials, angle, flat, inside)
          : createLocal(v, materials, angle, flat, inside);
    car.position.set(a.x, a.y);
    car.addChild(
      comparisonTrack(angle, flat, 5),
      flat ? build() : gpuScope(build),
    );
    view.cars.addChild(car);
    view.hits.set(a.id, car);
    retainNature(view, a, car);
  }
  const object = view.hits.get(a.id)!.children[1] as Container;
  applyMotion(object, a, state, angle, v);
}
function applyMotion(
  object: Container,
  a: LabAsset,
  state: LabState,
  angle: number,
  v: LocalKey | 'pwpostl' | 'gwl',
) {
  const motion = coachPreviewMotion({ ...a, angle }, state);
  if (v === 'pwpostl' || v === 'gwl' || v === 'wueGep')
    return previewLocalPost(object, { ...a, angle }, state, motion);
  const { value } = objectPreview(state, a);
  if (v === 'cl06b' && (value === 'hatchOpen' || value === 'hatchClosed'))
    updateLocal(object, {
      ...motion,
      door: 0,
      serviceDoor: value === 'hatchOpen' ? motion.door : 1 - motion.door,
    });
  else updateLocal(object, { ...motion, serviceDoor: 0 });
}
