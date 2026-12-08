import {
  LinearSRGBColorSpace,
  PCFShadowMap,
  Scene,
  WebGLRenderer,
} from 'three';
import type { Camera, Material, Object3D, WebGLRenderTarget } from 'three';
import type { Application, WebGLRenderer as PixiRenderer } from 'pixi.js';

function restorePixi(pixi: PixiRenderer) {
  pixi.gl.disable(pixi.gl.STENCIL_TEST);
  pixi.resetState();
  pixi.gl.clearColor(0, 0, 0, 0);
  pixi.gl.depthFunc(pixi.gl.LESS);
}

export function createThreeRenderer(app: Application) {
  const pixi = app.renderer as PixiRenderer,
    gl = pixi.gl;
  if (!(gl instanceof WebGL2RenderingContext))
    throw new Error('Three.js needs a WebGL2 context');
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  const three = new WebGLRenderer({
    canvas: app.canvas,
    context: gl,
    antialias: true,
  });
  three.autoClear = false;
  three.sortObjects = false;
  three.info.autoReset = false;
  three.outputColorSpace = LinearSRGBColorSpace;
  three.shadowMap.enabled = true;
  three.shadowMap.autoUpdate = false;
  three.shadowMap.type = PCFShadowMap;
  restorePixi(pixi);
  return three;
}

type Pass = (
  objects: Object3D[],
  camera: Camera,
  once?: boolean,
  override?: Material | null,
) => void;

function passSteps(app: Application, three: WebGLRenderer, scene: Scene) {
  const pixi = app.renderer as PixiRenderer,
    gl = pixi.gl;
  const begin = () => {
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    three.resetState();
    return pixi.renderTarget.renderTarget;
  };
  const end = (target: ReturnType<typeof begin>) => {
    scene.overrideMaterial = null;
    restorePixi(pixi);
    pixi.renderTarget.bind({ target, clear: false });
  };
  return { begin, end };
}

export function createPass(app: Application, three: WebGLRenderer) {
  const scene = new Scene(),
    { begin, end } = passSteps(app, three, scene);
  scene.matrixWorldAutoUpdate = false;
  const draw: Pass = (objects, camera, once = false, override = null) => {
    const target = begin();
    three.setViewport(0, 0, app.canvas.width, app.canvas.height);
    scene.children = objects;
    scene.overrideMaterial = override;
    if (once) three.clearStencil();
    three.render(scene, camera);
    end(target);
  };
  const into = (to: WebGLRenderTarget, objects: Object3D[], camera: Camera) => {
    const target = begin();
    three.setRenderTarget(to);
    three.setClearColor(0, 0);
    three.clear(true, false, false);
    scene.children = objects;
    three.render(scene, camera);
    three.setRenderTarget(null);
    end(target);
  };
  return Object.assign(draw, { into });
}
