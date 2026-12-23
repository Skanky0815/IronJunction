import { Matrix } from '../scene';
import { Matrix4 } from 'three';
import { view } from '../gpu/gpu-model';
import type { ModelMesh } from './model-engine';

type Flat = Pick<Matrix, 'a' | 'b' | 'c' | 'd' | 'tx' | 'ty'>;
export type Placement = {
  uPlace: Float32Array;
  uRoll: Float32Array;
  uLift: number;
  uPitch?: number;
  uText: number;
};

const rollMatrix = new Matrix4(),
  ground = new Matrix();

export function placementOf(mesh: ModelMesh) {
  const place = mesh.shader!.resources.place as { uniforms: Placement };
  return place.uniforms;
}

export function groundTransform(mesh: ModelMesh) {
  return ground
    .copyFrom(mesh.groupTransform)
    .prepend(view.uniforms.uStageToWorld as Matrix);
}

function roll(target: Matrix4, uRoll: Float32Array) {
  const [cr, sr, px, pz] = uRoll;
  if (cr === 1 && sr === 0) return;
  // prettier-ignore
  rollMatrix.set(
    cr, 0, -sr, px - cr * px + sr * pz,
    0, 1, 0, 0,
    sr, 0, cr, pz - sr * px - cr * pz,
    0, 0, 0, 1,
  );
  target.multiply(rollMatrix);
}

type Pose = Omit<Placement, 'uText'>;
export function placeModel(target: Matrix4, parent: Flat, at: Pose) {
  const yaw = at.uPlace[2],
    cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    { a, b, c, d, tx, ty } = parent;
  // prettier-ignore
  target.set(
    a * cy + c * sy, -a * sy + c * cy, 0, tx,
    b * cy + d * sy, -b * sy + d * cy, 0, ty,
    0, 0, 1, at.uLift,
    0, 0, 0, 1,
  );
  if (at.uPitch) target.multiply(rollMatrix.makeRotationY(-at.uPitch));
  roll(target, at.uRoll);
}
