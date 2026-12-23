import * as T from 'three';
import { frameCost, type FrameCost } from '../three/frame-cost';
import { Container, RenderContainer } from './node';
import { Mesh } from './mesh';
import { Graphics, Text } from './graphics';
import { Sprite } from './texture';
import { generateTexture, extract } from './bake';
import { flatMeshes } from './flat';
import { matrix, rawMeshes } from './raw';
import { Matrix } from './math';
import { ModelMesh } from '../three/model-engine';

function collect(node: Container, parent: Matrix, out: Container[]) {
  if (!node.isRenderable) return;
  const transform = node.groupTransform
    .copyFrom(node.transform())
    .prepend(parent);
  if (node instanceof Graphics && node.empty) return;
  if (
    node instanceof Mesh ||
    node instanceof RenderContainer ||
    node instanceof Graphics ||
    node instanceof Text ||
    node instanceof Sprite ||
    node.cacheResolution
  ) {
    out.push(node);
    return;
  }
  if (node.sortableChildren) node.children.sort((a, b) => a.zIndex - b.zIndex);
  for (const child of node.children) collect(child, transform, out);
}
export type Options = {
  canvas?: HTMLCanvasElement;
  resizeTo?: HTMLElement;
  width?: number;
  height?: number;
  resolution: number;
  antialias?: boolean;
  autoDensity?: boolean;
  background?: string | number;
  backgroundAlpha?: number;
  autoStart?: boolean;
};
function createDevice(canvas: HTMLCanvasElement, opts: Options) {
  const device = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: opts.antialias,
    stencil: true,
    preserveDrawingBuffer: opts.autoStart === false,
  });
  device.autoClear = false;
  device.sortObjects = false;
  device.info.autoReset = false;
  device.outputColorSpace = T.LinearSRGBColorSpace;
  device.shadowMap.enabled = true;
  device.shadowMap.autoUpdate = false;
  device.shadowMap.type = T.PCFShadowMap;
  return device;
}
export class Renderer {
  generateTexture = generateTexture;
  extract = extract;
  device: T.WebGLRenderer;
  private cabBounds = new T.Frustum();
  get cabView() {
    return !!this.frame.frustum;
  }
  setCabProjection(rows?: number[]) {
    this.frame.revision++;
    const m = this.frame.cab;
    if (rows) m.fromArray(rows).transpose();
    else m.identity();
    this.frame.frustum = rows
      ? this.cabBounds.setFromProjectionMatrix(m)
      : null;
  }
  profile?: () => boolean;
  cost?: FrameCost;
  directCalls = 0;
  directTriangles = 0;
  commands: Container[] = [];
  afterFrame?: () => void;
  model?: (node: ModelMesh) => void;
  resolution: number;
  private frame = {
    cab: new T.Matrix4(),
    frustum: null as T.Frustum | null,
    revision: 0,
    projection: new T.Matrix3(),
    stage: new T.Matrix3(),
  };
  private flat = flatMeshes(this.frame);
  private raw = rawMeshes(this.frame);
  private scene = new T.Scene();
  private eye = new T.Camera();
  private identity = new Matrix();
  private background: T.Color;
  constructor(
    private canvas: HTMLCanvasElement,
    private opts: Options,
  ) {
    this.device = createDevice(canvas, opts);
    this.resolution = opts.resolution;
    this.scene.matrixWorldAutoUpdate = false;
    this.background = new T.Color().setHex(
      typeof opts.background === 'string'
        ? parseInt(opts.background.slice(1), 16)
        : (opts.background ?? 0),
      T.LinearSRGBColorSpace,
    );
  }
  get width() {
    return this.canvas.width;
  }
  get height() {
    return this.canvas.height;
  }
  resize(w: number, h: number) {
    this.device.setSize(
      Math.max(1, Math.round(w * this.resolution)),
      Math.max(1, Math.round(h * this.resolution)),
      false,
    );
    if (this.opts.autoDensity) {
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';
    }
  }
  private flush() {
    if (!this.scene.children.length) return;
    const { render } = this.device.info;
    const { calls, triangles } = render;
    this.device.render(this.scene, this.eye);
    this.directCalls += render.calls - calls;
    this.directTriangles += render.triangles - triangles;
    this.scene.children.length = 0;
  }
  private begin(root: Container) {
    const width = this.width / this.resolution,
      height = this.height / this.resolution;
    this.cost = this.profile?.() ? frameCost() : undefined;
    this.device.info.reset();
    this.directCalls = 0;
    this.directTriangles = 0;
    this.device.setClearColor(
      this.background,
      this.cabView ? 0 : (this.opts.backgroundAlpha ?? 1),
    );
    this.device.clear(true, true, true);
    this.frame.projection.set(2 / width, 0, -1, 0, -2 / height, 1, 0, 0, 1);
    matrix(root.transform(), this.frame.stage);
    return {
      width,
      height,
      resolution: this.resolution,
      root: root.localTransform,
    };
  }
  render(root: Container) {
    const view = this.begin(root);
    this.commands.length = 0;
    for (const child of root.children)
      collect(child, this.identity, this.commands);
    for (const node of this.commands) {
      if (node instanceof ModelMesh && this.model) {
        this.flush();
        this.model(node);
      } else if (node instanceof RenderContainer) {
        this.flush();
        node.render();
      } else if (
        !this.cabView ||
        (node instanceof Mesh && (node.relief || node.landscape))
      ) {
        const mesh =
          node instanceof Mesh ? this.raw(node) : this.flat.get(node, view);
        if (mesh) {
          if (this.cost && node instanceof Mesh)
            recordLandscape(this.cost, node, mesh.geometry);
          this.scene.children.push(mesh);
        }
      }
    }
    this.flush();
    this.afterFrame?.();
  }
  destroy() {
    this.flat.dispose();
    this.device.dispose();
    this.commands.length = 0;
  }
}

function recordLandscape(cost: FrameCost, node: Mesh, g: T.BufferGeometry) {
  if (!node.landscape && !node.relief) return;
  const group = node.geometry.attributes.aSite ? 'trees' : 'ground';
  const n = g instanceof T.InstancedBufferGeometry ? g.instanceCount : 1;
  const count = g.groups.length
    ? g.groups.reduce((sum, part) => sum + part.count, 0)
    : Math.min(g.drawRange.count, g.index!.count);
  cost[group] += (n * count) / 3;
}
