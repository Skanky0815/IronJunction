// SPIKE (?engine=three): draws the captured Pixi GPU models with Three.js in
// the SAME WebGL2 context as Pixi, with a sun shadow map. Not production code.
import * as THREE from 'three';
import { RenderContainer, Sprite } from 'pixi.js';
import type { Container, Texture, WebGLRenderer } from 'pixi.js';
import { timed } from '../build-profile';
import { toWorld, visibleWorld } from '../camera-transform';
import { view as gpuUniforms } from '../gpu/gpu-model';
import type { Camera } from '../world-view-camera';
import type { WorldContext } from '../world-view-types';
import {
  spikeAdded,
  spikeArrays,
  spikeReliefs,
  spikeStats,
  threeShadowMapSize,
  threeShadows,
} from './registry';
import type { SpikeMesh } from './registry';
import { MODEL_FRAGMENT, MODEL_VERTEX } from './three-shader';

const DEPTH_RANGE = 4096;
const SLOTS = 9;
const GROUND_SHADE = 0.42;

type Live = {
  source: SpikeMesh;
  mesh: THREE.Mesh;
  place: Float32Array;
  roll: Float32Array;
  lift: { value: number } | number;
  position: { _updateID: number };
  seen: number;
};
type Flat = {
  stamp: number;
  visible: boolean;
  a: number;
  b: number;
  c: number;
  d: number;
  tx: number;
  ty: number;
};

const averages = new Map<number, THREE.Vector3>();
const pendingAverages: { texture: Texture; out: THREE.Vector3 }[] = [];
function averageColor(texture: Texture | undefined) {
  if (!texture) return new THREE.Vector3(1, 1, 1);
  const known = averages.get(texture.uid);
  if (known) return known;
  const out = new THREE.Vector3(1, 1, 1);
  averages.set(texture.uid, out);
  pendingAverages.push({ texture, out });
  return out;
}

// Runs outside the Pixi render pass: draws each material texture into an 8 px
// sprite and reads the mean colour back.
function resolveAverages(pixi: WebGLRenderer) {
  for (const { texture, out } of pendingAverages.splice(0)) {
    try {
      const sprite = new Sprite(texture);
      sprite.width = sprite.height = 8;
      const { pixels } = pixi.extract.pixels({ target: sprite, resolution: 1 });
      let r = 0,
        g = 0,
        b = 0,
        n = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const alpha = pixels[i + 3] / 255;
        if (alpha <= 0) continue;
        r += pixels[i] / alpha;
        g += pixels[i + 1] / alpha;
        b += pixels[i + 2] / alpha;
        n += 255;
      }
      if (n) out.set(r / n, g / n, b / n);
      sprite.destroy();
    } catch {
      out.set(1, 1, 1);
    }
  }
}

function createMaterials(shared: Record<string, THREE.IUniform>) {
  const cache = new Map<string, THREE.ShaderMaterial>();
  return (textures: (Texture | undefined)[], write: boolean) => {
    const key = textures.map((t) => t?.uid ?? 0).join(',') + `/${write}`;
    let material = cache.get(key);
    if (material) return material;
    const avg = [new THREE.Vector3(1, 1, 1), ...textures.map(averageColor)];
    while (avg.length < SLOTS) avg.push(new THREE.Vector3(1, 1, 1));
    material = new THREE.ShaderMaterial({
      vertexShader: MODEL_VERTEX,
      fragmentShader: MODEL_FRAGMENT,
      uniforms: {
        ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
        uAvg: { value: avg },
        ...shared,
      },
      lights: true,
      side: THREE.DoubleSide,
      transparent: !write,
      depthWrite: write,
      premultipliedAlpha: true,
    });
    cache.set(key, material);
    return material;
  };
}

function createGeometries() {
  const cache = new Map<unknown, THREE.BufferGeometry>();
  return (source: SpikeMesh) => {
    let geometry = cache.get(source.geometry);
    if (geometry) return geometry;
    const { arrays: a } = spikeArrays.get(source.geometry)!;
    geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(a.position, 3));
    geometry.setAttribute(
      'normal',
      new THREE.BufferAttribute(a.normal, 4, true),
    );
    geometry.setAttribute(
      'aColor',
      new THREE.BufferAttribute(a.color, 4, true),
    );
    geometry.setAttribute(
      'aMaterial',
      new THREE.BufferAttribute(a.material, 4),
    );
    geometry.setAttribute(
      'aOverlay',
      new THREE.BufferAttribute(a.overlay, 4, true),
    );
    geometry.setIndex(new THREE.BufferAttribute(a.index, 1));
    cache.set(source.geometry, geometry);
    source.geometry.once('destroy', () => {
      cache.delete(source.geometry);
      geometry!.dispose();
    });
    return geometry;
  };
}

function groundReceivers(scene: THREE.Scene) {
  const material = new THREE.ShadowMaterial({
    opacity: GROUND_SHADE,
    depthWrite: false,
  });
  const flat = new THREE.Mesh(new THREE.PlaneGeometry(9000, 6000), material);
  flat.position.set(800, 500, -0.03);
  flat.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [flat];
  for (const relief of spikeReliefs) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(relief.position, 3),
    );
    geometry.setIndex(new THREE.BufferAttribute(relief.index, 1));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.z = 0.004;
    mesh.updateMatrixWorld(true);
    meshes.push(mesh);
  }
  for (const mesh of meshes) {
    mesh.matrixAutoUpdate = false;
    mesh.matrixWorldAutoUpdate = false;
    mesh.receiveShadow = true;
    mesh.renderOrder = -1;
    scene.add(mesh);
  }
  return material;
}

function createSun(scene: THREE.Scene) {
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.castShadow = threeShadows;
  sun.shadow.mapSize.set(threeShadowMapSize, threeShadowMapSize);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 2.5;
  sun.matrixAutoUpdate = false;
  sun.target.matrixAutoUpdate = false;
  scene.add(sun, sun.target);
  return sun;
}

const axisX = new THREE.Vector3(),
  axisY = new THREE.Vector3(),
  direction = new THREE.Vector3(),
  UP = new THREE.Vector3(0, 0, 1);

function fitSun(
  sun: THREE.DirectionalLight,
  ctx: WorldContext,
  camera: Camera,
) {
  const u = gpuUniforms.uniforms.uSun as Float32Array;
  direction.set(u[0], u[1], Math.max(u[2], 0.12)).normalize();
  const v = visibleWorld(camera.view, ctx.element),
    center = new THREE.Vector3(
      (v.left + v.right) / 2,
      (v.top + v.bottom) / 2,
      0,
    ),
    radius = Math.hypot(v.right - v.left, v.bottom - v.top) / 2 + 12;
  const size = Math.pow(2, Math.ceil(Math.log2(radius) * 4) / 4);
  axisX.crossVectors(UP, direction).normalize();
  axisY.crossVectors(direction, axisX);
  const texel = (2 * size) / threeShadowMapSize;
  const dx = center.dot(axisX),
    dy = center.dot(axisY);
  center.addScaledVector(axisX, Math.round(dx / texel) * texel - dx);
  center.addScaledVector(axisY, Math.round(dy / texel) * texel - dy);
  sun.target.position.copy(center);
  sun.position.copy(center).addScaledVector(direction, 600);
  sun.up.copy(UP);
  sun.updateMatrix();
  sun.target.updateMatrix();
  sun.matrixWorld.copy(sun.matrix);
  sun.target.matrixWorld.copy(sun.target.matrix);
  const c = sun.shadow.camera;
  c.up.copy(UP);
  if (c.right !== size) {
    c.left = c.bottom = -size;
    c.right = c.top = size;
    c.near = 1;
    c.far = 1400;
    c.updateProjectionMatrix();
  }
  return { size, texel };
}

function setProjection(camera: THREE.Camera, ctx: WorldContext, live: Camera) {
  const { scale, tx, ty, rotation, squash, elevation } = live.view,
    width = ctx.element.clientWidth,
    height = ctx.element.clientHeight,
    s = Math.sin(rotation),
    c = Math.cos(rotation),
    k = Math.max(0, Math.cos(elevation) / Math.sin(elevation)),
    origin = toWorld(live.view, { x: 0, y: 0 }),
    originDepth = (origin.x * s + origin.y * c) * k,
    sx = (2 * scale) / width,
    sy = (2 * scale * squash) / height;
  camera.projectionMatrix.set(
    c * sx,
    -s * sx,
    0,
    (2 * tx) / width - 1,
    -s * sy,
    -c * sy,
    k * sy,
    1 - (2 * ty * squash) / height,
    (-s * k) / DEPTH_RANGE,
    (-c * k) / DEPTH_RANGE,
    -1 / DEPTH_RANGE,
    originDepth / DEPTH_RANGE,
    0,
    0,
    0,
    1,
  );
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}

function createFlattener(world: Container) {
  const cache = new WeakMap<Container, Flat>();
  let stamp = 0;
  const flat = (node: Container | null): Flat | null => {
    if (!node) return null;
    let entry = cache.get(node);
    if (entry?.stamp === stamp) return entry;
    entry ??= { stamp, visible: true, a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
    entry.stamp = stamp;
    if (node === world) {
      Object.assign(entry, {
        visible: true,
        a: 1,
        b: 0,
        c: 0,
        d: 1,
        tx: 0,
        ty: 0,
      });
      cache.set(node, entry);
      return entry;
    }
    const parent = flat(node.parent);
    if (!parent) return null;
    node.updateLocalTransform();
    const m = node.localTransform;
    entry.visible = parent.visible && node.visible && node.renderable;
    entry.a = parent.a * m.a + parent.c * m.b;
    entry.b = parent.b * m.a + parent.d * m.b;
    entry.c = parent.a * m.c + parent.c * m.d;
    entry.d = parent.b * m.c + parent.d * m.d;
    entry.tx = parent.a * m.tx + parent.c * m.ty + parent.tx;
    entry.ty = parent.b * m.tx + parent.d * m.ty + parent.ty;
    cache.set(node, entry);
    return entry;
  };
  return { flat, next: () => stamp++ };
}

const rollMatrix = new THREE.Matrix4();
function placeMesh(live: Live, parent: Flat) {
  const { place, roll } = live,
    yaw = place[2],
    cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    lift = typeof live.lift === 'number' ? live.lift : live.lift.value;
  const { a, b, c, d, tx, ty } = parent;
  live.mesh.matrixWorld.set(
    a * cy + c * sy,
    -a * sy + c * cy,
    0,
    tx,
    b * cy + d * sy,
    -b * sy + d * cy,
    0,
    ty,
    0,
    0,
    1,
    lift,
    0,
    0,
    0,
    1,
  );
  if (roll[0] === 1 && roll[1] === 0) return;
  const [cr, sr, px, pz] = roll;
  rollMatrix.set(
    cr,
    0,
    -sr,
    px - cr * px + sr * pz,
    0,
    1,
    0,
    0,
    sr,
    0,
    cr,
    pz - sr * px - cr * pz,
    0,
    0,
    0,
    1,
  );
  live.mesh.matrixWorld.multiply(rollMatrix);
}

type PlaceGroup = {
  uniforms: { uPlace: Float32Array; uRoll: Float32Array; uLift: number };
};

function createLive(
  source: SpikeMesh,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
): Live {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.matrixAutoUpdate = false;
  mesh.matrixWorldAutoUpdate = false;
  mesh.castShadow = source.write;
  mesh.receiveShadow = true;
  const place = (source.mesh.shader!.resources as { place: PlaceGroup }).place;
  return {
    source,
    mesh,
    place: place.uniforms.uPlace,
    roll: place.uniforms.uRoll,
    lift: place.uniforms.uLift,
    position: source.geometry.getBuffer('aPosition') as unknown as {
      _updateID: number;
    },
    seen: 0,
  };
}

export function mountThreeWorld(ctx: WorldContext, camera: Camera) {
  const { app, layers, element } = ctx;
  const pixi = app.renderer as WebGLRenderer;
  pixi.gl.pixelStorei(pixi.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  pixi.gl.pixelStorei(pixi.gl.UNPACK_FLIP_Y_WEBGL, false);
  const three = timed(
    'threeRenderer',
    () =>
      new THREE.WebGLRenderer({
        canvas: app.canvas,
        context: pixi.gl as WebGL2RenderingContext,
        antialias: true,
      }),
  );
  three.autoClear = false;
  three.outputColorSpace = THREE.LinearSRGBColorSpace;
  three.shadowMap.enabled = threeShadows;
  three.shadowMap.type = THREE.PCFShadowMap;
  pixi.resetState();

  const scene = new THREE.Scene();
  scene.matrixWorldAutoUpdate = false;
  const eye = new THREE.Camera();
  eye.matrixAutoUpdate = false;
  eye.matrixWorldAutoUpdate = false;
  const sun = createSun(scene);
  const shared = {
    uSun: { value: new THREE.Vector4() },
    uDay: { value: new THREE.Vector4() },
  };
  const materialFor = createMaterials(shared),
    geometryFor = createGeometries(),
    flattener = createFlattener(layers.world),
    lives = new Set<Live>();
  const ground = groundReceivers(scene);

  const adopt = () => {
    for (const source of spikeAdded.splice(0)) {
      if (source.mesh.destroyed) continue;
      const { textures } = spikeArrays.get(source.geometry)!;
      const live = createLive(
        source,
        geometryFor(source),
        materialFor(textures, source.write),
      );
      lives.add(live);
      scene.add(live.mesh);
      source.mesh.once('destroyed', () => {
        lives.delete(live);
        scene.remove(live.mesh);
      });
    }
  };

  const sync = () => {
    flattener.next();
    for (const live of lives) {
      const parent = flattener.flat(live.source.mesh.parent);
      const visible = !!parent?.visible && live.source.mesh.visible;
      live.mesh.visible = visible;
      if (!visible) continue;
      placeMesh(live, parent);
      if (live.position._updateID !== live.seen) {
        live.seen = live.position._updateID;
        live.mesh.geometry.attributes.position.needsUpdate = true;
      }
    }
  };

  let frames = 0;
  const draw = () => {
    const started = performance.now();
    adopt();
    sync();
    const synced = performance.now();
    const u = gpuUniforms.uniforms;
    shared.uSun.value.fromArray(u.uSun as Float32Array);
    shared.uDay.value.fromArray(u.uDay as Float32Array);
    ground.opacity = GROUND_SHADE * (u.uSun as Float32Array)[3];
    setProjection(eye, ctx, camera);
    const fit = fitSun(sun, ctx, camera);
    const target = pixi.renderTarget.renderTarget;
    const gl = pixi.gl;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    three.resetState();
    three.setViewport(0, 0, app.canvas.width, app.canvas.height);
    three.render(scene, eye);
    pixi.resetState();
    pixi.renderTarget.bind(target, false);
    const done = performance.now();
    element.dataset.threeStats = JSON.stringify({
      frames: ++frames,
      ...spikeStats,
      liveMeshes: lives.size,
      drawCalls: three.info.render.calls,
      triangles: three.info.render.triangles,
      programs: three.info.programs?.length ?? 0,
      syncMs: Math.round((synced - started) * 100) / 100,
      renderMs: Math.round((done - synced) * 100) / 100,
      shadowHalfSize: fit.size,
      shadowTexelM: Math.round(fit.texel * 1000) / 1000,
      shadows: threeShadows,
    });
  };

  let first = true;
  const bridge = new RenderContainer({
    render: () => {
      if (!first) return draw();
      first = false;
      timed('threeFirstRender', draw);
    },
  });
  bridge.label = 'three-bridge';
  layers.world.addChildAt(bridge, layers.world.getChildIndex(layers.labels));
  element.dataset.engine = 'three';
  app.ticker.add(
    () => {
      if (!pendingAverages.length) return;
      resolveAverages(pixi);
    },
    undefined,
    -100,
  );
  return () => {
    three.dispose();
  };
}
