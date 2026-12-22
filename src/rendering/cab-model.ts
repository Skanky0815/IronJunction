import type { CabLayout } from './cab-layout';
import { ModelMesh } from './three/model-engine';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { gpuScope, gpuModelOf } from './gpu/gpu-routing';
import { paintAssemblyFaces } from './modular/drawing';
import { assemblyFaces } from './modular/mesh';
import { point, transform } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import type { CabId, CabReadings } from '../shared/cab-profile';
import type { Part } from './modular/assembly';
import type { Lettering } from './lettering/lettering';
type Shapes = Part['shapes'];
export type CabPivot = {
  id: string;
  horizontal?: number;
  front: boolean;
  axis: number;
  z: number;
  shapes: Shapes;
};

type Builder = { root: Container; center: number; materials: MaterialPalette };
type CabModel<Id extends CabId = CabId> = {
  id: Id;
  layout: CabLayout;
  fixed: () => Shapes;
  lettering: () => Lettering;
  pivots: () => CabPivot[];
  angles: (v: CabReadings) => number[];
};
function layer(
  { root, materials, center }: Builder,
  id: string,
  shapes: Shapes,
  angle = 0,
) {
  const node = new ModelLayer();
  node.label = root.label + ':' + id;
  root.addChild(node);
  const position = transform(point(center), point(), angle);
  const faces = assemblyFaces([
    { id, origin: point(), position, angle, shapes },
  ]);
  for (const face of faces) {
    if (face.material === 'iron') face.material = 'cabMetal';
    if (face.material === 'timber') face.material = 'cabWood';
  }
  paintAssemblyFaces(node, faces, materials);
  const model = gpuModelOf(node)!;
  for (const mesh of model.root.children)
    if (mesh instanceof ModelMesh) mesh.cab = true;
  return model;
}
function swivel(
  model: NonNullable<ReturnType<typeof gpuModelOf>>,
  x: number,
  y: number,
  angle: number,
  amount: number,
) {
  const pivot = point(x, y);
  const before = transform(pivot, point(), angle),
    after = transform(pivot, point(), angle + amount);
  model.root.position.set(before.x - after.x, before.y - after.y);
  model.place(0, 0, angle + amount);
}
function movingParts(builder: Builder, pivots: CabPivot[]) {
  return pivots.map(({ id, axis, z, front, horizontal, shapes }) => {
    const yaw = front ? Math.PI / 2 : 0;
    const model = layer(builder, id, shapes, -yaw);
    return (angle: number, amount: number) => {
      if (horizontal !== undefined)
        return swivel(model, axis + builder.center, horizontal, angle, amount);
      model.place(0, 0, angle + yaw);
      model.roll(amount, front ? axis : axis + builder.center, z);
    };
  });
}
function build(spec: CabModel, materials: MaterialPalette) {
  const root = new Container({ label: spec.id + ':driver-cab' });
  const builder = { root, center: spec.layout.center, materials };
  const fixed = layer(builder, 'backhead', spec.fixed());
  const letters = spec.lettering().mount(root);
  const moving = movingParts(builder, spec.pivots());
  return Object.assign(root, {
    updateCab(angle: number, v: CabReadings) {
      fixed.place(0, 0, angle);
      letters.place(0, 0, angle);
      const angles = spec.angles(v);
      moving.forEach((move, i) => move(angle, angles[i]));
    },
  });
}
export function cabModel<Id extends CabId>(spec: CabModel<Id>) {
  const create = (materials: MaterialPalette) =>
    gpuScope(() =>
      build(spec, {
        ...materials,
        cabMetal: materials.iron,
        cabWood: materials.timber,
      }),
    );
  return Object.assign(create, { id: spec.id, layout: spec.layout });
}
