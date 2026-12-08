import { Mesh } from 'pixi.js';
import type { Geometry, Renderer, Shader } from 'pixi.js';

export type ModelSink = {
  lost: () => boolean;
  accepts: () => boolean;
  draw: (mesh: ModelMesh) => void;
};
export type ShadowReceiver = {
  position: Float32Array;
  columns: number;
  rows: number;
};

const sinks = new WeakMap<Renderer, ModelSink>();
let owner: object | null = null,
  target: ShadowReceiver[] = [];

export class ModelMesh extends Mesh<Geometry, Shader> {
  override readonly renderPipeId: string = 'customRender';
  drawn: unknown = null;

  render(renderer: Renderer) {
    const sink = sinks.get(renderer);
    if (sink?.lost()) return;
    if (sink?.accepts()) sink.draw(this);
    else if (this.geometry.getBuffer('aPosition').data)
      renderer.renderPipes.mesh.execute(this as unknown as Mesh);
  }
}

export const capturesModels = () => owner !== null;

export function beginModelCapture(receivers: ShadowReceiver[]) {
  const token = {};
  owner = token;
  target = receivers;
  return () => {
    if (owner === token) owner = null;
  };
}

export function stopModelCapture() {
  owner = null;
}

export function attachModelSink(renderer: Renderer, sink: ModelSink) {
  sinks.set(renderer, sink);
  return () => {
    if (sinks.get(renderer) === sink) sinks.delete(renderer);
  };
}

export function addShadowReceiver(receiver: ShadowReceiver) {
  if (owner) target.push(receiver);
}
