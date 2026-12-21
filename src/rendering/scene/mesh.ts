import type { TypedArray } from 'three';
import { Container, Resource } from './node';
import { Bounds, Rectangle } from './math';
import type { Texture } from './texture';
export class Buffer extends Resource {
  version = 0;
  private payload: TypedArray | null;
  constructor(data: TypedArray) {
    super();
    this.payload = data;
  }
  get data() {
    return this.payload!;
  }
  set data(d: TypedArray) {
    this.payload = d;
    this.update();
  }
  update() {
    this.version++;
  }
  release(data: TypedArray | null = null) {
    this.payload = data;
  }
}
type Attr = { buffer: TypedArray | Buffer; format: string; instance?: boolean };
type Spec = {
  attributes?: Record<string, Attr>;
  indexBuffer?: Uint16Array | Uint32Array;
  instanceCount?: number;
};
export class Geometry extends Resource {
  indexBuffer: Buffer;
  indexCount = 0;
  attributes: Record<string, Attr & { buffer: Buffer }>;
  buffers: Buffer[];
  instanceCount: number;
  private box?: Rectangle;
  constructor(opts: Spec) {
    super();
    this.attributes = Object.fromEntries(
      Object.entries(opts.attributes ?? {}).map(([k, a]) => [
        k,
        {
          ...a,
          buffer: a.buffer instanceof Buffer ? a.buffer : new Buffer(a.buffer),
        },
      ]),
    );
    this.indexBuffer = new Buffer(opts.indexBuffer ?? new Uint32Array());
    this.buffers = [
      ...new Set(Object.values(this.attributes).map((a) => a.buffer)),
      this.indexBuffer,
    ];
    this.instanceCount = opts.instanceCount ?? 1;
  }
  getBuffer(name: string) {
    return this.attributes[name].buffer;
  }
  get bounds() {
    if (this.box) return this.box;
    const a = this.attributes.aPosition ?? this.attributes.aCorner;
    const b = new Bounds(),
      p = a?.buffer.data,
      step = Number(a?.format.split('x')[1] ?? 2);
    if (p) for (let i = 0; i < p.length; i += step) b.point(p[i], p[i + 1]);
    return (this.box = b.rect());
  }
  override destroy(buffers = false) {
    if (this.destroyed) return;
    super.destroy();
    if (buffers) for (const b of this.buffers) b.destroy();
    this.buffers = [];
  }
}
export class MeshGeometry extends Geometry {
  constructor({
    positions,
    uvs,
    indices,
  }: {
    positions: Float32Array;
    uvs: Float32Array;
    indices: Uint32Array;
  }) {
    super({
      attributes: {
        aPosition: { buffer: positions, format: 'float32x2' },
        aUv: { buffer: uvs, format: 'float32x2' },
      },
      indexBuffer: indices,
    });
  }
}
type Values = Record<string, { value: unknown; type: string }>;
export class UniformGroup<V extends Values = Values> {
  uniforms: { [K in keyof V]: V[K]['value'] };
  version = 0;
  constructor(values: V) {
    this.uniforms = Object.fromEntries(
      Object.entries(values).map(([k, v]) => [k, v.value]),
    ) as typeof this.uniforms;
  }
  update() {
    this.version++;
  }
}
export type GlProgram = { vertex: string; fragment: string };
type SpecShader = { gl: GlProgram; resources: Record<string, unknown> };
export class Shader extends Resource {
  resources: Record<string, unknown>;
  gl: GlProgram;
  constructor(opts: SpecShader) {
    super();
    this.gl = opts.gl;
    this.resources = opts.resources;
  }
  static from(opts: SpecShader) {
    return new Shader(opts);
  }
}
export class State {
  depthTest = false;
  depthMask = false;
  blendMode = 'normal';
  static for2d() {
    return new State();
  }
}
export class Mesh<
  G extends Geometry = Geometry,
  S extends Shader = Shader,
> extends Container {
  geometry: G;
  shader?: S;
  texture?: Texture;
  relief = false;
  landscape = false;
  state = State.for2d();
  blendMode = 'normal';
  constructor(opts: {
    geometry: G;
    shader?: S;
    texture?: Texture;
    label?: string;
  }) {
    super({ label: opts.label });
    this.geometry = opts.geometry;
    this.shader = opts.shader;
    this.texture = opts.texture;
  }
  override getLocalBounds() {
    return this.geometry.bounds;
  }
}
