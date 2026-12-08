import {
  BufferAttribute,
  BufferGeometry,
  Mesh,
  PlaneGeometry,
  ShadowMaterial,
} from 'three';
import type { TypedArray } from 'three';
import type { ShadowReceiver } from './model-engine';
import { boundingSphere } from './three-geometry';

const PLANE_SIZE = 40000;
const PLANE_LEVEL = -0.03;
const RELIEF_LIFT = 0.004;

function freeze(mesh: Mesh) {
  mesh.updateMatrixWorld(true);
  mesh.matrixAutoUpdate = false;
  mesh.matrixWorldAutoUpdate = false;
  mesh.receiveShadow = true;
  return mesh;
}

function reliefMesh(relief: ShadowReceiver, material: ShadowMaterial) {
  const geometry = new BufferGeometry(),
    position = new BufferAttribute(relief.position, 3),
    index = new BufferAttribute(relief.index, 1);
  geometry.setAttribute('position', position);
  geometry.setIndex(index);
  geometry.boundingSphere = boundingSphere(relief.position);
  for (const attribute of [position, index])
    attribute.onUpload(function (this: BufferAttribute) {
      (this as { array: TypedArray | null }).array = null;
    });
  const mesh = new Mesh(geometry, material);
  mesh.position.z = RELIEF_LIFT;
  return freeze(mesh);
}

export function createReceivers() {
  const material = new ShadowMaterial({
    opacity: 0,
    depthWrite: false,
  });
  const plane = new Mesh(new PlaneGeometry(PLANE_SIZE, PLANE_SIZE), material);
  plane.position.z = PLANE_LEVEL;
  const meshes = [freeze(plane)],
    pending: ShadowReceiver[] = [];
  return {
    meshes,
    pending,
    adopt() {
      for (const relief of pending.splice(0))
        meshes.push(reliefMesh(relief, material));
    },
    shade(strength: number) {
      material.opacity = strength;
      return strength > 0.002;
    },
    dispose() {
      for (const mesh of meshes) mesh.geometry.dispose();
      material.dispose();
    },
  };
}
