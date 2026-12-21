import { Camera as Eye } from 'three';
import type { Object3D } from 'three';
import type { Live } from './three-models';
import type { Runs } from './three-runs';
export function fixedEye(rows?: number[]) {
  const eye = new Eye();
  eye.matrixAutoUpdate = false;
  eye.matrixWorldAutoUpdate = false;
  if (rows) eye.projectionMatrix.fromArray(rows).transpose();
  return eye;
}

export function createFrame() {
  const runs: Runs = { order: [], ends: new Set() };
  return {
    id: 0,
    ready: false,
    runs,
    pool: [] as Object3D[][],
    pooled: 0,
    casters: [] as Object3D[],
    grouped: [] as Live[],
    lives: [] as Live[],
    passes: 0,
    culled: 0,
    bands: [0, 0, 0, 0],
    reused: false,
    texel: 0,
    shade: 0,
  };
}
