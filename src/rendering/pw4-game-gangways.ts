import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { Pw4Variant } from './pw4-spec';
import type { ExpressGangways } from './express-coach-gangway';
import { pw4GangwayParts } from './pw4-gangways';
import { placeAssembly, point } from './modular/assembly';
import { paintCoachLayer } from './compartment-coach-paint';
import { omkPalette } from './omk-paint';
import { gpuModelOf } from './gpu/gpu-routing';
export function pw4GameGangways(v: Pw4Variant, materials: MaterialPalette) {
  const layer = new ModelLayer({ label: 'pw4-gangways' });
  const palette = omkPalette(materials);
  let last = '';
  return {
    layer,
    update(connections: ExpressGangways, yaw: number) {
      const key = JSON.stringify(connections);
      if (key !== last) {
        last = key;
        layer.clear();
        paintCoachLayer(layer, gangwayParts(v, connections), palette, false);
      }
      gpuModelOf(layer)?.place(0, 0, yaw);
    },
  };
}

function gangwayParts(v: Pw4Variant, connections: ExpressGangways) {
  return placeAssembly(
    {
      id: 'pw4',
      parts: [
        { id: 'pw4', origin: point(), shapes: [] },
        ...pw4GangwayParts(v, connections),
      ],
    },
    {},
  ).filter((p) => p.id.startsWith('pw4:gangway:'));
}
