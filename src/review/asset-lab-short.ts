import { Container } from '../rendering/scene';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { setGpuCamera } from '../rendering/gpu/gpu-model';
import { placedShort, shortPlates } from '../rendering/short-wagon';
import { wagonLegends } from '../rendering/goods-wagon-lettering';
import { omkLayer, omkPalette } from '../rendering/omk-paint';
import { objectPreview } from './asset-lab-preview-model';
import { definition, labVehicle } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

const sideView = (a: LabAsset) => definition(a.kind).object?.variant === 'side';
type Motion = { open: number; front: number };
const positions = new WeakMap<Container, Motion>();
const moving = (id: string) => /:(door|lid):|:end-wall:-1$/.test(id);

function opening(a: LabAsset, state: LabState) {
  const p = objectPreview(state, a);
  if (p.elapsed === null) {
    const open = a.kind.endsWith(':open') ? 1 : 0;
    return { open, front: open };
  }
  const t = Math.min(1, p.elapsed / 2),
    f = Math.round(t * t * (3 - 2 * t) * 30) / 30;
  if (p.value === 'hatchOpen' || p.value === 'hatchClosed')
    return { open: 0, front: p.value === 'hatchClosed' ? 1 - f : f };
  return { open: p.value === 'doorClosed' ? 1 - f : f, front: 0 };
}

function shortPalette(view: LabView) {
  return {
    ...omkPalette({ ...view.coalMaterials, ...view.platformMaterials }),
    coachPaint: view.coalMaterials.iron,
  };
}

function assemble(
  view: LabView,
  a: LabAsset,
  object: Container,
  motion: Motion,
) {
  const v = labVehicle(a.kind),
    side = sideView(a);
  const parts = placedShort(v, a.angle, motion.open, motion.front);
  const palette = shortPalette(view);
  if (!positions.has(object)) {
    object.addChild(comparisonTrack(a.angle, side, v.length / 2 + 0.7));
    const fixed = parts.filter((p) => !moving(p.id));
    if (!side) object.addChild(omkLayer(fixed, palette, false));
    wagonLegends(object, a.angle, side, shortPlates(v)).mount();
  }
  object.getChildByLabel('flaps')?.destroy({ children: true, context: true });
  const layer = omkLayer(
    side ? parts : parts.filter((p) => moving(p.id)),
    palette,
    side,
  );
  layer.label = 'flaps';
  if (side) object.addChildAt(layer, 1);
  else object.addChild(layer);
  positions.set(object, motion);
}

export function drawLabShort(view: LabView, a: LabAsset, state: LabState) {
  setGpuCamera({ scale: state.zoom, tx: view.world.x, ty: view.world.y }, 0);
  const motion = opening(a, state);
  const cached = restoreNature(view, a);
  const object = cached
    ? view.hits.get(a.id)!
    : new Container({ label: 'vehicle:shortWagon' });
  const last = positions.get(object);
  if (last?.open === motion.open && last.front === motion.front) return;
  const draw = () => assemble(view, a, object, motion);
  if (sideView(a)) draw();
  else gpuScope(draw);
  if (cached) return;
  object.position.set(a.x, a.y);
  view.cars.addChild(object);
  view.hits.set(a.id, object);
  retainNature(view, a, object);
}
