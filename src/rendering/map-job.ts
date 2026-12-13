import { viewAngle, viewElevation } from './modular/assembly';
import type { MaterialKind } from './modular/assembly';
import { capturesModels } from './three/model-engine';
import type { WorldContext } from './world-view-types';

export function mapJob(ctx: WorldContext) {
  const palette = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const textures = (Object.keys(palette) as MaterialKind[]).filter(
    (key) => palette[key],
  );
  return {
    network: ctx.network,
    textures,
    split: capturesModels(),
    angle: viewAngle(),
    elevation: viewElevation(),
  };
}
