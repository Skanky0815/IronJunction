import { Graphics } from '../../scene';
import type { ModelLayer } from '../../model-layer';
import type { Container } from '../../scene';
import type { GameState, Switch } from '../../../shared/types';
import type { WorldContext } from '../../world-view-types';
import { gpuLift } from '../../gpu/gpu-routing';
import { placeAssembly, point } from '../../modular/assembly';
import { paintAssemblyInOrder } from '../../modular/drawing';
import { RAIL_LEVEL } from '../../track-style';
import { bedHeight } from '../track3d/track3d-bed-height';
import { driveGraphics, placeDriveParts } from '../mechanical-drive-drawing';
import { RAIL_PROFILE } from '../track3d/track3d-profile';
import { slipStrip } from './slip-map-parts';
import {
  slipDriveModel,
  slipRodSegments,
  slipTongueOutlines,
} from './slip-map-equipment';

type SlipEntry = {
  drive: Container;
  rods: Graphics;
  tongues: ModelLayer;
  elapsed: number;
  base: number;
};

const materials = (ctx: WorldContext) => ({
  ...ctx.artwork.coal,
  ...ctx.artwork.platform,
});

function paintDrive(ctx: WorldContext, s: GameState, sw: Switch, e: SlipEntry) {
  if (sw.hand) return;
  const model = slipDriveModel(s.network, sw, e.elapsed),
    g = driveGraphics(e.drive);
  gpuLift(bedHeight(s.network, model.origin), () =>
    paintAssemblyInOrder(
      g,
      placeDriveParts(model, {
        pivot: point(),
        yaw: 0,
        side: model.side,
        elapsed: e.elapsed,
      }),
      materials(ctx),
    ),
  );
}

function paintRods(s: GameState, sw: Switch, e: SlipEntry) {
  e.rods.clear();
  for (const rod of slipRodSegments(s.network, sw, e.elapsed)) {
    e.rods
      .moveTo(rod.from.x, rod.from.y)
      .lineTo(rod.to.x, rod.to.y)
      .stroke({ color: 0x48433c, width: rod.drive ? 0.09 : 0.06 });
    for (const p of [rod.from, rod.to])
      e.rods.circle(p.x, p.y, 0.05).fill(0x48433c);
  }
}

function paintTongues(
  ctx: WorldContext,
  s: GameState,
  sw: Switch,
  e: SlipEntry,
) {
  const { slip, outlines } = slipTongueOutlines(s.network, sw, e.elapsed);
  const parts = outlines.map((outline, i) => ({
    id: `tongue-${i}`,
    origin: point(),
    shapes: slipStrip(slip, outline, undefined, RAIL_PROFILE.height, 1),
  }));
  e.tongues.clear();
  gpuLift(RAIL_LEVEL + e.base, () =>
    paintAssemblyInOrder(
      e.tongues,
      placeAssembly({ id: `slip-tongues:${sw.id}`, parts }, {}),
      materials(ctx),
    ),
  );
}

export function redrawSlip(
  ctx: WorldContext,
  s: GameState,
  sw: Switch,
  e: SlipEntry,
) {
  paintDrive(ctx, s, sw, e);
  paintRods(s, sw, e);
  paintTongues(ctx, s, sw, e);
  return true;
}
