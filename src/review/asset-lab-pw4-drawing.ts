import { updatePw4Motion } from '../rendering/pw4-motion';
import { pw4PreviewMotion } from './asset-lab-pw4-preview';
import { Container } from '../rendering/scene';
import { createPw4 } from '../rendering/pw4-drawing';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { setGpuCamera } from '../rendering/gpu/gpu-model';
import type { Pw4Variant } from '../rendering/pw4-spec';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function drawLabPw4(view: LabView, a: LabAsset, state: LabState) {
  setGpuCamera({ scale: state.zoom, tx: view.world.x, ty: view.world.y }, 0);
  if (restoreNature(view, a)) {
    updatePw4Motion(
      view.hits.get(a.id)!.children[1] as Container,
      pw4PreviewMotion(a, state),
    );
    return;
  }
  const [v, mode] = definition(a.kind).object!.variant.split(':');
  const side = ['side', 'opposite', 'front', 'rear'].includes(mode),
    angle =
      mode === 'opposite'
        ? Math.PI
        : ['front', 'rear'].includes(mode)
          ? a.angle
          : side
            ? 0
            : a.angle;
  const car = new Container({ label: `vehicle:${a.kind}` });
  buildCar(car, view, v as Pw4Variant, mode, angle, side);
  car.position.set(a.x, a.y);
  car.boundsArea = car.getLocalBounds().rectangle.clone();
  view.cars.addChild(car);
  view.hits.set(a.id, car);
  updatePw4Motion(car.children[1] as Container, pw4PreviewMotion(a, state));
  retainNature(view, a, car);
}

function buildCar(
  car: Container,
  view: LabView,
  v: Pw4Variant,
  mode: string,
  angle: number,
  side: boolean,
) {
  car.addChild(
    comparisonTrack(angle, side),
    (side ? (fn: () => Container) => fn() : gpuScope)(() =>
      createPw4(
        v,
        { ...view.coalMaterials, ...view.platformMaterials },
        angle,
        side,
        Number(mode === 'open'),
        mode === 'open',
      ),
    ),
  );
}
