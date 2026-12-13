import { Scene } from 'three';
import type {
  Camera,
  Material,
  Object3D,
  WebGLRenderTarget,
  WebGLRenderer,
} from 'three';

type Pass = (
  objects: Object3D[],
  camera: Camera,
  once?: boolean,
  override?: Material | null,
) => void;

export function createPass(three: WebGLRenderer) {
  const scene = new Scene();
  scene.matrixWorldAutoUpdate = false;
  const draw: Pass = (objects, camera, once = false, override = null) => {
    scene.children = objects;
    scene.overrideMaterial = override;
    if (once) three.clearStencil();
    three.render(scene, camera);
    scene.overrideMaterial = null;
  };
  const into = (to: WebGLRenderTarget, objects: Object3D[], camera: Camera) => {
    three.setRenderTarget(to);
    three.setClearColor(0, 0);
    three.clear(true, false, false);
    scene.children = objects;
    three.render(scene, camera);
    three.setRenderTarget(null);
    scene.overrideMaterial = null;
  };
  return Object.assign(draw, { into });
}
