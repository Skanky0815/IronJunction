import { Container } from '../scene';
import type { MaterialPalette } from '../coal-materials';
import {
  layerCoplanar,
  materialGroups,
  meshLayers,
  type GpuFace,
} from './gpu-faces';
import {
  geometryOf,
  layerMesh,
  modelPlacement,
  placementUpdater,
  shaderCache,
} from './gpu-model';

export function createGpuStaticTemplate(
  faces: GpuFace[],
  palette: MaterialPalette,
) {
  const layers = templateLayers(faces, palette);
  let users = 0;
  const create = (lift = 0) => {
    users++;
    const root = new Container(),
      place = modelPlacement(lift),
      shaderFor = shaderCache(place, root);
    for (const { geometry, slots, glow, write } of layers)
      root.addChild(
        layerMesh(geometry, shaderFor(slots, palette, glow), write, true),
      );
    root.once('destroyed', () => {
      if (--users === 0) for (const layer of layers) layer.geometry.destroy();
    });
    return { root, place: placementUpdater(place) };
  };
  const buffers = new Set(layers.flatMap((layer) => layer.geometry.buffers));
  return Object.assign(create, {
    bytes: [...buffers].reduce(
      (sum, buffer) => sum + buffer.data.byteLength,
      0,
    ),
  });
}

function templateLayers(faces: GpuFace[], palette: MaterialPalette) {
  return materialGroups(layerCoplanar(faces), palette).flatMap((group) =>
    meshLayers(group.faces).map((layer) => ({
      geometry: geometryOf(layer.faces, group.slots, layer.glow),
      slots: group.slots,
      write: layer.write,
      glow: layer.glow,
    })),
  );
}
