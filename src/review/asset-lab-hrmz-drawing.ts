import { updateHrmzMotion } from '../rendering/hrmz-motion';
import { hrmzPreviewMotion } from './asset-lab-hrmz-preview';
import { updateHrmzPairTrack } from './asset-lab-hrmz-track';
import type { Graphics } from '../rendering/scene';
import { Container } from '../rendering/scene';
import { createHrmz } from '../rendering/hrmz-drawing';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { setGpuCamera } from '../rendering/gpu/gpu-model';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { hrmzPairTrack } from './asset-lab-hrmz-track';
import { definition } from './asset-lab-catalogue';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function drawLabHrmz(view: LabView, a: LabAsset, state: LabState) {
  setGpuCamera({ scale: state.zoom, tx: view.world.x, ty: view.world.y }, 0);
  if (restoreNature(view, a)) return animate(view.hits.get(a.id)!, a, state);
  const variant = definition(a.kind).object!.variant,
    mode = variant.replace(':cab', '');
  const side = ['side', 'opposite', 'front', 'rear', 'pair-side'].includes(
    mode,
  );
  const angle =
    mode === 'opposite'
      ? Math.PI
      : side && !['front', 'rear'].includes(mode)
        ? 0
        : a.angle;
  const car = new Container({ label: 'vehicle:' + a.kind });
  const pair = mode.startsWith('pair');
  build(car, view, variant, angle, side, pair);
  car.position.set(a.x, a.y);
  car.boundsArea = car.getLocalBounds().rectangle.clone();
  view.cars.addChild(car);
  view.hits.set(a.id, car);
  retainNature(view, a, car);
  animate(car, a, state);
}

function build(
  car: Container,
  view: LabView,
  mode: string,
  angle: number,
  side: boolean,
  pair: boolean,
) {
  car.addChild(
    pair && !side
      ? hrmzPairTrack(angle, mode.replace(':cab', '') === 'pair-curve')
      : comparisonTrack(
          angle,
          side,
          pair ? 10.5 : mode.endsWith(':cab') ? 5.8 : 5.3,
        ),
    (side ? (fn: () => Container) => fn() : gpuScope)(() =>
      createHrmz(
        { ...view.coalMaterials, ...view.platformMaterials },
        angle,
        side,
        mode,
      ),
    ),
  );
}

function animate(car: Container, a: LabAsset, state: LabState) {
  const motion = hrmzPreviewMotion(a, state),
    mode = definition(a.kind).object!.variant;
  updateHrmzMotion(car.children[1] as Container, motion);
  if (mode.startsWith('pair') && !mode.startsWith('pair-side'))
    updateHrmzPairTrack(car.children[0] as Graphics, a.angle, motion.bend);
}
