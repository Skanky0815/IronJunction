import { Container, Graphics } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { placedFischwagen } from './fischwagen-model';
import { fischwagenBounds, fischwagenTrackPose } from './fischwagen-vehicle';
import { omkLayer, omkPalette } from './omk-paint';
import { gpuModelOf } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { releaseHrmzResources } from './hrmz-resources';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

const movingPart = (id: string) => id.includes(':wheel-spokes:');
type Entry = ReturnType<typeof build>;
type Context = {
  materials: MaterialPalette;
  wheels: WheelPhases;
  entries: Map<string, Entry>;
};

export function createWorldFischwagen(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const c: Context = { materials, wheels, entries: new Map() };
  return {
    place: (
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      s: GameState,
    ) => place(c, pool, v, selected, s),
    update: (s: GameState) => tick(c, s),
  };
}

export function fischwagenPalette(materials: MaterialPalette) {
  return {
    ...omkPalette(materials),
    coachPaint: materials.timber ?? materials.sawmillBoard,
    coachRoof: materials.roofingFelt ?? materials.stone,
  };
}

function build(materials: MaterialPalette) {
  const object = new Container({ label: 'vehicle:fischwagen' });
  const parts = placedFischwagen(),
    palette = fischwagenPalette(materials);
  object.addChild(
    omkLayer(
      parts.filter((p) => !movingPart(p.id)),
      palette,
      false,
    ),
  );
  const movers = parts
    .filter((p) => movingPart(p.id))
    .map((p) => {
      const layer = omkLayer([p], palette, false);
      object.addChild(layer);
      return { layer, x: p.position.x };
    });
  object.addChild(selection(0));
  return { object: releaseHrmzResources(object), movers, phase: NaN, yaw: NaN };
}

function selection(angle: number) {
  const b = fischwagenBounds(angle);
  return new Graphics({ label: 'fischwagen-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.2 });
}

function place(
  c: Context,
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  s: GameState,
) {
  const object = pool.take(v.id, 'fischwagen', () => {
    const e = build(c.materials);
    c.entries.set(v.id, e);
    return e.object;
  });
  const pose = fischwagenTrackPose(s, v);
  object.position.set(pose.x, pose.y);
  turnObject(object, pose.angle, {
    label: 'fischwagen-selection',
    draw: selection,
  });
  roll(c.entries.get(v.id)!, pose.angle, c.wheels.phase(v.id));
  object.getChildByLabel('fischwagen-selection')!.visible = selected;
}

function tick(c: Context, s: GameState) {
  let changed = false;
  for (const [id, e] of c.entries) {
    if (e.object.destroyed || !s.vehicles[id]) c.entries.delete(id);
    else changed = roll(e, e.yaw, c.wheels.phase(id)) || changed;
  }
  return changed;
}

function roll(e: Entry, yaw: number, phase: number) {
  if (e.yaw === yaw && e.phase === phase) return false;
  Object.assign(e, { yaw, phase });
  for (const p of e.movers) {
    const model = gpuModelOf(p.layer);
    model?.place(0, 0, yaw);
    model?.roll(phase, p.x, 0.5);
  }
  return true;
}
