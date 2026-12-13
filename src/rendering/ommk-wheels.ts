import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { gpuActive, gpuModelOf } from './gpu/gpu-routing';
import { paintAssemblyFaces } from './modular/drawing';
import { assemblyFaces } from './modular/mesh';
import { point } from './modular/assembly';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { spokePart } from './wheel-spokes';
import { paintG10Side } from './g10-side-view';
import { OMMK, ommkSpec, type OmmkVariant } from './ommk-spec';
export function ommkWheels(v: OmmkVariant, angle: number, side: boolean) {
  const root = new Container(),
    center = ommkSpec(v).center;
  if (!gpuActive() || side) return sideWheels(root, center, angle);
  const wheels = [-2.25, 2.25].map((x) => ({
    g: gpuAxle(root, x, center, angle),
    x: x - center,
  }));
  return {
    root,
    update: (phase: number) =>
      wheels.forEach(({ g, x }) => gpuModelOf(g)!.roll(phase, x, 0.5)),
  };
}
function gpuAxle(root: Container, x: number, center: number, angle: number) {
  const g = new ModelLayer();
  const parts = wagonRunningGear(OMMK.axleBase)
    .filter((p) => p.id.includes('wheel-spokes:') && p.origin.x === x)
    .map((p) => ({
      ...p,
      parent: undefined,
      position: point(x - center),
      angle: 0,
    }));
  paintAssemblyFaces(g, assemblyFaces(parts), {});
  gpuModelOf(g)!.place(0, 0, angle);
  root.addChild(g);
  return g;
}

function sideWheels(root: Container, center: number, angle: number) {
  const g = new ModelLayer();
  root.addChild(g);
  return {
    root,
    update: (phase: number) => {
      g.clear();
      const p = spokePart([-2.25, 2.25], phase, -center);
      p.shapes = [
        ...p.shapes,
        ...p.shapes
          .filter((s) => s.kind === 'surface')
          .map((s) => ({ ...s, points: [...s.points].reverse() })),
      ];
      paintG10Side(g, [{ ...p, position: point(), angle }], {});
    },
  };
}
