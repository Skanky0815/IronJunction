import { Mesh } from 'pixi.js';
import type { Geometry, Renderer, Shader } from 'pixi.js';

export type ModelSink = {
  lost: () => boolean;
  accepts: () => boolean;
  draw: (mesh: ModelMesh) => void;
};
export type ShadowReceiver = { position: Float32Array; index: Uint32Array };

const sinks = new WeakMap<Renderer, ModelSink>();
let captures = 0,
  target: ShadowReceiver[] = [];

export class ModelMesh extends Mesh<Geometry, Shader> {
  override readonly renderPipeId: string = 'customRender';

  render(renderer: Renderer) {
    const sink = sinks.get(renderer);
    if (sink?.lost()) return;
    if (sink?.accepts()) sink.draw(this);
    else if (this.geometry.getBuffer('aPosition').data)
      renderer.renderPipes.mesh.execute(this as unknown as Mesh);
  }
}

export const capturesModels = () => captures > 0;

export function beginModelCapture(receivers: ShadowReceiver[]) {
  captures++;
  target = receivers;
  let open = true;
  return () => {
    if (open) captures--;
    open = false;
  };
}

export function attachModelSink(renderer: Renderer, sink: ModelSink) {
  sinks.set(renderer, sink);
  return () => {
    if (sinks.get(renderer) === sink) sinks.delete(renderer);
  };
}

export function addShadowReceiver(receiver: ShadowReceiver) {
  if (captures) target.push(receiver);
}
