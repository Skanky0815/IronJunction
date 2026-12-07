import { Container } from 'pixi.js';
import type { MaterialPalette } from '../coal-materials';
import { layerCoplanar, materialGroups, type GpuFace } from './gpu-faces';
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
  const create = () => {
    users++;
    const root = new Container(),
      place = modelPlacement(0),
      shaderFor = shaderCache(place);
    for (const layer of layers)
      root.addChild(
        layerMesh(layer.geometry, shaderFor(layer.slots, palette), layer.write),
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
    [true, false].flatMap((write) => {
      const selected = group.faces.filter((face) => face.alpha >= 1 === write);
      return selected.length
        ? [
            {
              geometry: geometryOf(selected, group.slots),
              slots: group.slots,
              write,
            },
          ]
        : [];
    }),
  );
}
