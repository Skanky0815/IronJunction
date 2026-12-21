import { objectPreview } from './asset-lab-preview-model';
import { createLocal } from '../rendering/bay-local-drawing';
import { localCars, placedLocal, type LocalKey } from '../rendering/bay-local';
import { Container } from '../rendering/scene';
import { updateLocal } from '../rendering/bay-local-motion';
import { coachPreviewMotion } from './asset-lab-coach-preview';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawEngineAnchors } from './asset-lab-t161-anchors';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { Definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export const localSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'bay-lokal';
const cars = Object.keys(localCars) as LocalKey[];
const modes = {
  model: 'Schrägansicht',
  side: 'Seitenansicht',
  back: 'Gegenseite',
  inside: 'Innenraum',
};
export function localCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    cars.flatMap((key) =>
      Object.entries(modes).map(([mode, title]) => [
        'local:' + key + ':' + mode,
        {
          label: localCars[key].name + ' · ' + title,
          prefix: 'L',
          category: 'vehicle',
          object: { type: 'local', variant: key + ':' + mode },
        },
      ]),
    ),
  );
}
export function localDefaults(): LabAsset[] {
  const rows = [
    ['side', -8.1, 0],
    ['model', -3.4, 0.24],
    ['back', 3.8, Math.PI],
    ['inside', 8.6, -0.18],
  ] as const;
  return [
    ...rows.flatMap(([mode, y, angle], i) =>
      cars.map((key, j) => ({
        id: 'L' + i + j,
        kind: 'local:' + key + ':' + mode,
        x: (j - 1) * 10.25,
        y,
        angle,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 21, y: -8.3, angle: 0 },
  ];
}
export function localZoom() {
  const host = document.querySelector('#viewport')!;
  return Math.min((host.clientWidth - 22) / 31, (host.clientHeight - 32) / 25);
}
export function describeLocal() {
  document.querySelector('.toolbar > span')!.textContent =
    'Bayern · Lokalbahn um 1910 · BCL Bay 05  |  CL Bay 06a  |  CL Bay 06b';
  document.querySelector('footer')!.textContent =
    'Von links nach rechts BCL Bay 05 (II/III), CL Bay 06a (III) und CL Bay 06b (III mit Dienstabteil). Darunter Schrägansicht, Gegenseite und Innenraum. Stellwerk rechts zum Maßvergleich.';
}
function layout(a: LabAsset) {
  const [, id, mode] = a.kind.split(':');
  const v = id as LocalKey,
    flat = mode === 'side' || mode === 'back';
  const angle = flat ? (Math.cos(a.angle) < 0 ? Math.PI : 0) : a.angle;
  return { v, flat, angle, inside: mode === 'inside' };
}
export function drawLocalAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected && state.selected !== a.id) return;
  const { flat, angle, inside, v } = layout(a);
  const parts = placedLocal(v, angle, inside);
  drawEngineAnchors(view, a, state, parts, flat);
}
export function drawLocal(view: LabView, a: LabAsset, state: LabState) {
  const { v, angle, flat, inside } = layout(a);
  if (!restoreNature(view, a)) {
    const car = new Container({ label: 'vehicle:' + a.kind });
    const materials = { ...view.coalMaterials, ...view.platformMaterials };
    const build = () => createLocal(v, materials, angle, flat, inside);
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
  const motion = coachPreviewMotion({ ...a, angle }, state);
  const { value } = objectPreview(state, a);
  if (v === 'cl06b' && (value === 'hatchOpen' || value === 'hatchClosed'))
    updateLocal(object, {
      ...motion,
      door: 0,
      serviceDoor: value === 'hatchOpen' ? motion.door : 1 - motion.door,
    });
  else updateLocal(object, { ...motion, serviceDoor: 0 });
}
