import { lineStop } from '../line-motion';
import { switchHeight } from '../../simulation/track-height';
import { ModelLayer } from '../model-layer';
import {
  driveGraphics,
  paintMechanicalDrive,
} from './mechanical-drive-drawing';
import { heightOffset, point } from '../modular/assembly';
import { BED_TOP, RAIL_LEVEL } from '../track-style';
import { gpuLift } from '../gpu/gpu-routing';
import { Container, Graphics } from '../scene';
import type { GameState, Switch } from '../../shared/types';
import type { WorldContext } from '../world-view-types';
import { turnoutDriveSide, turnoutEquipmentAnchors } from './turnout-anchors';
import { bedHeight } from './track3d/track3d-bed-height';
import { drawStudyStretcher } from './tongue-drawing';
import { paintTongues3d } from './track3d/track3d-tongues';
import { TONGUE_DURATION } from './tongue-motion';
import { STRETCHER_HEIGHT } from './stretcher-model';
import { slipOfSwitch } from './slip/slip-map-frame';
import { redrawSlip } from './slip/slip-map-motion';
import type { StretcherSide } from './stretcher-model';

type Entry = {
  drive: Container;
  rods: Graphics;
  tongues: ModelLayer;
  target: boolean;
  elapsed: number;
  painted: string;
  base: number;
};
const scenes = new WeakMap<WorldContext, Map<string, Entry>>();

export function mapStretcherSide(
  ctx: Pick<WorldContext, 'network'>,
  sw: Switch,
): StretcherSide {
  return turnoutDriveSide(ctx.network, sw);
}

function entry(ctx: WorldContext, scene: Map<string, Entry>, sw: Switch) {
  let e = scene.get(sw.id);
  if (!e) {
    e = {
      drive: new Container({ label: `turnout-drive:${sw.id}` }),
      rods: new Graphics(),
      tongues: new ModelLayer(),
      target: sw.active === sw.branches[1],
      elapsed: TONGUE_DURATION,
      painted: '',
      base: switchHeight(ctx.network, sw),
    };
    const rods = heightOffset(STRETCHER_HEIGHT + BED_TOP + e.base);
    e.rods.position.set(rods.x, rods.y);
    ctx.layers.trackRods.addChild(e.rods);
    ctx.layers.signalLayer.addChild(e.drive);
    ctx.layers.trackTongues.addChild(e.tongues);
    scene.set(sw.id, e);
  }
  return e;
}

function paint(
  ctx: WorldContext,
  s: GameState,
  sw: Switch,
  e: Entry,
  dt: number,
  snap: boolean,
) {
  const target = advanceTurnout(s, sw, e, dt, snap);
  const props = ctx.props.current;
  const highlighted =
    props.showSignals &&
    props.selection?.kind === 'interlocking' &&
    props.hoveredLever?.kind === 'switch' &&
    props.hoveredLever.id === sw.id;
  const key = `${target}:${e.elapsed}:${highlighted}`;
  if (key === e.painted) return false;
  e.painted = key;
  redraw(ctx, s, sw, e, !!highlighted);
  return true;
}

function redraw(
  ctx: WorldContext,
  s: GameState,
  sw: Switch,
  e: Entry,
  highlighted: boolean,
) {
  if (slipOfSwitch(s.network, sw.id)) return redrawSlip(ctx, s, sw, e);
  paintDrive(ctx, s, sw, e);
  const n = { ...s.network, switches: [sw] };
  e.rods.clear();
  e.tongues.clear();
  drawStudyStretcher(n, e.rods, e.elapsed, mapStretcherSide(ctx, sw));
  gpuLift(RAIL_LEVEL + e.base, () =>
    paintTongues3d(
      e.tongues,
      n,
      e.elapsed,
      { ...ctx.artwork.coal, ...ctx.artwork.platform },
      highlighted,
    ),
  );
  return true;
}

export function paintWorldTurnouts(
  ctx: WorldContext,
  s: GameState,
  dt: number,
  reducedMotion: boolean,
) {
  let scene = scenes.get(ctx);
  if (!scene) {
    scene = new Map();
    scenes.set(ctx, scene);
  }
  const snap = s.paused || reducedMotion;
  let changed = false;
  for (const sw of s.network.switches)
    changed = paint(ctx, s, sw, entry(ctx, scene, sw), dt, snap) || changed;
  if (!changed) return false;
  ctx.element.dataset.turnoutAnimations = [...scene]
    .map(
      ([id, e]) =>
        `${id}:${e.target ? 'branch' : 'straight'}:${e.elapsed < TONGUE_DURATION ? 'moving' : 'settled'}`,
    )
    .join(',');
  return changed;
}

function paintDrive(ctx: WorldContext, s: GameState, sw: Switch, e: Entry) {
  if (sw.hand) return;
  gpuLift(driveLift(ctx, sw), () =>
    paintMechanicalDrive(
      driveGraphics(e.drive),
      s.network,
      sw,
      {
        pivot: point(),
        yaw: 0,
        side: mapStretcherSide(ctx, sw),
        elapsed: e.elapsed,
      },
      { ...ctx.artwork.coal, ...ctx.artwork.platform },
    ),
  );
}

const lifted = new WeakMap<WorldContext, string>();
export function liftTrackwork(
  ctx: WorldContext,
  rotation: number,
  elevation: number,
) {
  const key = `${rotation}/${elevation}`;
  if (lifted.get(ctx) === key) return false;
  lifted.set(ctx, key);
  const slant = Math.max(0, Math.cos(elevation) / Math.sin(elevation));
  const lift = (h: number) => ({
    x: -h * slant * Math.sin(rotation),
    y: -h * slant * Math.cos(rotation),
  });
  for (const e of scenes.get(ctx)?.values() ?? [])
    e.rods.position.copyFrom(lift(STRETCHER_HEIGHT + BED_TOP + e.base));
  return true;
}

function driveLift(ctx: WorldContext, sw: Switch) {
  const drive = turnoutEquipmentAnchors(
    ctx.network,
    sw,
    mapStretcherSide(ctx, sw),
  ).drive;
  return bedHeight(ctx.network, drive);
}

function advanceTurnout(
  s: GameState,
  sw: Switch,
  e: Entry,
  dt: number,
  snap: boolean,
) {
  const target = sw.active === sw.branches[1];
  const moving = target !== e.target || e.elapsed < TONGUE_DURATION;
  if (target !== e.target) {
    e.elapsed = TONGUE_DURATION - e.elapsed;
    e.target = target;
  }
  e.elapsed = snap
    ? TONGUE_DURATION
    : Math.min(TONGUE_DURATION, e.elapsed + Math.max(0, Math.min(0.1, dt)));
  if (!sw.hand && moving && e.elapsed === TONGUE_DURATION && !s.paused) {
    const at = s.network.nodes[sw.nodeId].point;
    lineStop('tongue', at);
    lineStop('wire', at);
  }
  return target;
}
