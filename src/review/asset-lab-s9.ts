import { Container } from '../rendering/scene';
import { updateS9Animation } from '../rendering/s9-animation';
import { createS9, S9_NUMBER } from '../rendering/s9-drawing';
import type { S9Variant } from '../rendering/s9-model';
import type { S9Motion } from '../rendering/s9-motion';
import { S9 } from '../rendering/s9-spec';
import { sampleFleet } from '../test-levels/sample-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { definition } from './asset-lab-catalogue';
import type { Definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';

export const s9Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 's9';

export const s9Zoom = () =>
  Math.min(
    (document.querySelector('#viewport')!.clientWidth - 50) / 50,
    (document.querySelector('#viewport')!.clientHeight - 45) / 34,
  );

const VARIANTS: Record<S9Variant, string> = {
  model: 'Kartenansicht',
  side: 'Seitenansicht',
  front: 'Frontansicht',
  rear: 'Rückansicht',
  engine: 'Lok einzeln',
  tender: 'Tender 2’2’ T31,5',
  chassis: 'Fahrwerk',
  'bogie-left': 'Vorläufer · Schwenkprobe links',
  'bogie-right': 'Vorläufer · Schwenkprobe rechts',
};

export function s9Catalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(VARIANTS).map(([variant, label]) => [
      `s9-model:${variant}`,
      {
        label: `S 9 · Baukasten · ${label}`,
        prefix: 'S9-',
        category: 'vehicle',
        object: { type: 's9', variant },
        vehicle: () => ({
          ...sampleFleet()['lok-01'],
          model: 'Preußische S 9',
          length: S9.length,
          number: S9_NUMBER,
        }),
      },
    ]),
  );
}

export function s9Defaults(): LabAsset[] {
  return [
    { id: 'A01', kind: 's9-model:model', x: -12, y: -11, angle: Math.PI / 9 },
    { id: 'A02', kind: 's9-model:side', x: 12, y: -11, angle: 0 },
    {
      id: 'B01',
      kind: 's9-model:model',
      x: -12,
      y: 0,
      angle: (Math.PI * 10) / 9,
    },
    { id: 'B02', kind: 's9-model:side', x: 12, y: 0, angle: Math.PI },
    { id: 'E01', kind: 's9-model:engine', x: -15, y: 11, angle: 0 },
    { id: 'T01', kind: 's9-model:tender', x: -1, y: 11, angle: Math.PI / 6 },
    { id: 'F01', kind: 's9-model:front', x: 7, y: 11, angle: Math.PI / 2 },
    { id: 'R01', kind: 's9-model:rear', x: 12, y: 11, angle: -Math.PI / 2 },
    { id: 'P01', kind: 'p8-model:model', x: 0, y: 21, angle: Math.PI / 9 },
    { id: 'S01', kind: 'interlocking', x: 19, y: 11, angle: 0 },
  ];
}

export function drawLabS9(view: LabView, asset: LabAsset, state: LabState) {
  if (restoreNature(view, asset)) return animate(view, asset, state);
  const { variant, side, angle } = labS9View(asset);
  const object = new Container({ label: `vehicle:${asset.kind}:draft` });
  object.addChild(
    comparisonTrack(
      angle,
      side,
      variant === 'tender' ? 4.5 : variant === 'engine' ? 6.6 : 11,
    ),
    createS9(
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      variant,
    ),
  );
  object.position.set(asset.x, asset.y);
  object.boundsArea = object.getLocalBounds().rectangle.clone();
  view.cars.addChild(object);
  view.hits.set(asset.id, object);
  retainNature(view, asset, object);
  animate(view, asset, state);
}

function labS9View(asset: LabAsset) {
  const variant = definition(asset.kind).object!.variant as S9Variant;
  const side = ['side', 'front', 'rear', 'engine', 'chassis'].includes(variant);
  const flat = side && !['front', 'rear'].includes(variant);
  const angle = !flat ? asset.angle : Math.cos(asset.angle) < 0 ? Math.PI : 0;
  return { variant, side, angle };
}

function animate(view: LabView, asset: LabAsset, state: LabState) {
  updateS9Animation(
    view.hits.get(asset.id)!.children[1] as Container,
    s9PreviewMotion(asset, state),
  );
}

export function s9PreviewSpec(): PreviewSpec {
  return {
    kind: 'vehicle',
    title: 'S 9: Fahrwerk',
    duration: 8,
    states: [
      { value: 'halt', label: 'Stillstand' },
      { value: 'routeA', label: 'Drehgestelle · Kurve links' },
      { value: 'routeB', label: 'Drehgestelle · Kurve rechts' },
      { value: 'rolling', label: 'Fahrwerk vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Fahrwerk rückwärts · 6 km/h' },
      { value: 'half', label: 'Sanddeckel öffnen' },
      { value: 'straight', label: 'Sanddeckel schließen' },
      { value: 'doorOpen', label: 'Wasserdeckel öffnen' },
      { value: 'doorClosed', label: 'Wasserdeckel schließen' },
    ],
  };
}

export function s9PreviewMotion(asset: LabAsset, state: LabState): S9Motion {
  const p = objectPreview(state, asset),
    time = Math.floor((p.elapsed ?? 0) * 24) / 24,
    turn = p.value === 'routeA' ? 1 : p.value === 'routeB' ? -1 : 0,
    t = Math.max(0, Math.min(1, time / 2.5)),
    eased = t * t * (3 - 2 * t);
  return {
    leadingYaw: turn ? turn * 0.14 : undefined,
    tenderRearYaw: -turn * 0.1,
    tenderFrontYaw: turn * 0.1,
    rotation: ['rolling', 'reverseRolling'].includes(p.value)
      ? ((p.value === 'rolling' ? -1 : 1) * time * (6 / 3.6)) / S9.radius
      : 0,
    sand: p.value === 'half' ? eased : p.value === 'straight' ? 1 - eased : 0,
    water:
      p.value === 'doorOpen' ? eased : p.value === 'doorClosed' ? 1 - eased : 0,
  };
}

export function describeS9() {
  if (!s9Setup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    `S 9 · Baukasten · ${S9.length.toLocaleString('de-DE')} m · 2’B1’ n4v + 2’2’ T31,5`;
  document.querySelector('footer')!.textContent =
    'A01/B01: beide schrägen Ansichten · A02/B02: beide Seiten · E01: Lok · T01: Tender · F01/R01: Front/Heck · P01: P 8 zum Vergleich · S01: Stellwerk. Maße nach Konstruktionszeichnung 1908–1910; Fahrwerk und Drehgestelle im Animationstest.';
}
