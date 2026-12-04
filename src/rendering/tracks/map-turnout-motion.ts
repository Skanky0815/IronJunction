import { createMechanicalDrive } from './mechanical-drive-drawing';
import { heightOffset, point } from '../modular/assembly';
import { TRACK_RAIL_HEIGHT } from '../track-style';
import { Container, Graphics } from 'pixi.js';
import type { GameState, Switch } from '../../shared/types';
import type { WorldContext } from '../world-view-types';
import { turnoutDriveSide } from './turnout-anchors';
import { drawStudyTongues, drawStudyStretcher } from './tongue-drawing';
import { STUDY_RAIL_COLORS } from './trackwork';
import { TONGUE_DURATION } from './tongue-motion';
import { STRETCHER_HEIGHT } from './stretcher-model';
import type { StretcherSide } from './stretcher-model';

type Entry = {
  drive: Container;
  rods: Graphics;
  tongues: Graphics;
  target: boolean;
  elapsed: number;
  painted: string;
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
      tongues: new Graphics(),
      target: sw.active === sw.branches[1],
      elapsed: TONGUE_DURATION,
      painted: '',
    };
    const rods = heightOffset(STRETCHER_HEIGHT),
      tongues = heightOffset(TRACK_RAIL_HEIGHT);
    e.rods.position.set(rods.x, rods.y);
    e.tongues.position.set(tongues.x, tongues.y);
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
) {
  const target = sw.active === sw.branches[1];
  if (target !== e.target) {
    e.elapsed = TONGUE_DURATION - e.elapsed;
    e.target = target;
  }
  const snap =
    s.paused || matchMedia('(prefers-reduced-motion: reduce)').matches;
  e.elapsed = snap
    ? TONGUE_DURATION
    : Math.min(TONGUE_DURATION, e.elapsed + Math.max(0, Math.min(0.1, dt)));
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
  paintDrive(ctx, s, sw, e);
  const n = { ...s.network, switches: [sw] };
  e.rods.clear();
  e.tongues.clear();
  drawStudyStretcher(n, e.rods, e.elapsed, mapStretcherSide(ctx, sw));
  drawStudyTongues(
    n,
    e.tongues,
    {
      ...STUDY_RAIL_COLORS,
      head: highlighted ? 0xe1d6a5 : STUDY_RAIL_COLORS.head,
    },
    e.elapsed,
  );
  return true;
}

export function paintWorldTurnouts(
  ctx: WorldContext,
  s: GameState,
  dt: number,
) {
  let scene = scenes.get(ctx);
  if (!scene) {
    scene = new Map();
    scenes.set(ctx, scene);
  }
  let changed = false;
  for (const sw of s.network.switches)
    changed = paint(ctx, s, sw, entry(ctx, scene, sw), dt) || changed;
  ctx.element.dataset.turnoutAnimations = [...scene]
    .map(
      ([id, e]) =>
        `${id}:${e.target ? 'branch' : 'straight'}:${e.elapsed < TONGUE_DURATION ? 'moving' : 'settled'}`,
    )
    .join(',');
  return changed;
}

function paintDrive(ctx: WorldContext, s: GameState, sw: Switch, e: Entry) {
  for (const child of e.drive.removeChildren())
    child.destroy({ children: true });
  if (sw.hand) return;
  e.drive.addChild(
    createMechanicalDrive(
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
  ctx.layers.rails.position.copyFrom(lift(TRACK_RAIL_HEIGHT));
  for (const e of scenes.get(ctx)?.values() ?? []) {
    e.rods.position.copyFrom(lift(STRETCHER_HEIGHT));
    e.tongues.position.copyFrom(lift(TRACK_RAIL_HEIGHT));
  }
  return true;
}
