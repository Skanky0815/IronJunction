import {
  layerCoplanar,
  materialGroups,
  meshLayers,
  modelArrays,
} from './gpu-faces';
import type { GpuFace } from './gpu-faces';
import { tileFaces } from './gpu-tiles';
import type { MaterialKind } from '../modular/assembly';

export type PackOptions = { textures: MaterialKind[]; split: boolean };
export type PackedModel = ReturnType<typeof packModel>;

export function packModel(faces: GpuFace[], { textures, split }: PackOptions) {
  const materials = Object.fromEntries(textures.map((key) => [key, true]));
  return Array.from(packLayers(faces, materials, split));
}

export function* packLayers(
  faces: GpuFace[],
  materials: Partial<Record<MaterialKind, unknown>>,
  split: boolean,
) {
  for (const group of materialGroups(layerCoplanar(faces), materials)) {
    const { slots } = group;
    for (const { faces, write, glow } of meshLayers(group.faces)) {
      for (const tile of split && write ? tileFaces(faces) : [faces]) {
        yield { slots, write, glow, arrays: modelArrays(tile, slots, glow) };
      }
    }
  }
}

export function modelBuffers(layers: PackedModel) {
  return layers.flatMap(({ arrays: { detail, ...arrays } }) => {
    const buffers = Object.values(arrays).map((a) => a.buffer as ArrayBuffer);
    if (detail) buffers.push(detail.reduced.buffer as ArrayBuffer);
    return buffers;
  });
}
