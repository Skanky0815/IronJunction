import {
  LinearSRGBColorSpace,
  PCFShadowMap,
  Scene,
  WebGLRenderer,
} from 'three';
import type { Camera, Object3D } from 'three';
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

export function createPass(app: Application, three: WebGLRenderer) {
  const pixi = app.renderer as PixiRenderer,
    gl = pixi.gl,
    scene = new Scene();
  scene.matrixWorldAutoUpdate = false;
  return (objects: Object3D[], camera: Camera, once = false) => {
    const target = pixi.renderTarget.renderTarget;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    three.resetState();
    three.setViewport(0, 0, app.canvas.width, app.canvas.height);
    scene.children = objects;
    if (once) three.clearStencil();
    three.render(scene, camera);
    restorePixi(pixi);
    pixi.renderTarget.bind({ target, clear: false });
  };
}
