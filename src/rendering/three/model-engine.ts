import { Mesh } from '../scene/mesh';
import type { Geometry, Shader, TextureSource } from '../scene';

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

let owner: object | null = null,
  target: ShadowReceiver[] = [],
  scenery: SceneryShadows = { cards: [], canopy: [] };

export class ModelMesh extends Mesh<Geometry, Shader> {
  drawn: unknown = null;
  cab = false;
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

export function addShadowReceiver(receiver: ShadowReceiver) {
  if (owner) target.push(receiver);
}

export function addTreeCards(cards: TreeCard[]) {
  if (owner) scenery.cards.push(...cards);
}

export function addCanopy(sites: Float32Array) {
  if (owner && sites.length) scenery.canopy.push(sites);
}
