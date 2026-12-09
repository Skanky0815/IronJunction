import { Mesh } from 'pixi.js';
import type { Geometry, Renderer, Shader, TextureSource } from 'pixi.js';

export type ModelSink = {
  lost: () => boolean;
  accepts: () => boolean;
  draw: (mesh: ModelMesh) => void;
};
export type ShadowReceiver = {
  position: Float32Array;
  columns: number;
  rows: number;
  curved?: boolean;
};

export type TreeCard = {
  source: TextureSource;
  bounds: { x: number; y: number; width: number; height: number };
  sites: Float32Array;
  level?: number;
};
export type SceneryShadows = { cards: TreeCard[]; canopy: Float32Array[] };

const sinks = new WeakMap<Renderer, ModelSink>();
let owner: object | null = null,
  target: ShadowReceiver[] = [],
  scenery: SceneryShadows = { cards: [], canopy: [] };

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

export function beginModelCapture(
  receivers: ShadowReceiver[],
  shadows: SceneryShadows = { cards: [], canopy: [] },
) {
  const token = {};
  owner = token;
  target = receivers;
  scenery = shadows;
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

export function addTreeCards(cards: TreeCard[]) {
  if (owner) scenery.cards.push(...cards);
}

export function addCanopy(sites: Float32Array) {
  if (owner && sites.length) scenery.canopy.push(sites);
}
