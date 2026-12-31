import type { PlacedPart } from '../rendering/modular/assembly';
import { a8Anchors, placedA8, a8Plates } from '../rendering/a8-model';

import { Container } from '../rendering/scene';
import { omkLayer, omkPalette } from '../rendering/omk-paint';
import { wagonLegends } from '../rendering/goods-wagon-lettering';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { setGpuCamera } from '../rendering/gpu/gpu-model';
import { labVehicle } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawWagonPoints } from './asset-lab-fischwagen';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

import { a8Motion } from './asset-lab-a8-preview';
import type { A8Motion } from '../rendering/a8-hatches';

const positions = new WeakMap<Container, A8Motion>();
const groups = ['door', 'hatch'] as const;

function mount(
  a: LabAsset,
  object: Container,
  parts: PlacedPart[],
  palette: ReturnType<typeof omkPalette>,
) {
  const v = labVehicle(a.kind),
    side = a.kind.endsWith(':side');
  object.addChild(comparisonTrack(a.angle, side, v.length / 2 + 0.5));
  if (!side) {
    const fixed = parts.filter(
      (p) => !groups.some((g) => p.id.startsWith('v:' + g + ':')),
    );
    object.addChild(omkLayer(fixed, palette, false));
  }
  wagonLegends(object, a.angle, side, a8Plates(v)).mount();
}

function assemble(
  view: LabView,
  a: LabAsset,
  object: Container,
  motion: A8Motion,
) {
  const v = labVehicle(a.kind),
    side = a.kind.endsWith(':side');
  const last = positions.get(object);
  const full = a.kind.endsWith(':open');
  const parts = placedA8(v.brakeCab, a.angle, motion, v.model, full);
  const palette = omkPalette({
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  if (!last) mount(a, object, parts, palette);
  for (const group of side ? (['portrait'] as const) : groups) {
    if (group !== 'portrait' && last?.[group] === motion[group]) continue;
    object.getChildByLabel(group)?.destroy({ children: true, context: true });
    const layer = omkLayer(
      side ? parts : parts.filter((p) => p.id.startsWith('v:' + group + ':')),
      palette,
      side,
    );
    layer.label = group;
    if (side) object.addChildAt(layer, 1);
    else object.addChild(layer);
  }
  positions.set(object, motion);
}

export function drawLabA8(view: LabView, a: LabAsset, state: LabState) {
  const cached = restoreNature(view, a);
  const object = cached
    ? view.hits.get(a.id)!
    : new Container({ label: 'vehicle:v' });
  const motion = a8Motion(a, state),
    last = positions.get(object);
  if (last?.door === motion.door && last.hatch === motion.hatch) return;
  setGpuCamera({ scale: state.zoom, tx: view.world.x, ty: view.world.y }, 0);
  const draw = () => assemble(view, a, object, motion);
  if (a.kind.endsWith(':side')) draw();
  else gpuScope(draw);
  if (cached) return;
  object.position.set(a.x, a.y);
  view.cars.addChild(object);
  view.hits.set(a.id, object);
  retainNature(view, a, object);
}
export function drawA8Anchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected !== a.id) return;
  const anchors = a8Anchors(labVehicle(a.kind).brakeCab, a8Motion(a, state));
  drawWagonPoints(view, a, anchors, a.kind.endsWith(':side'));
}
