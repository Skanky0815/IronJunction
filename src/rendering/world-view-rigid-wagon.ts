import type { CargoDoors } from '../simulation/cargo-doors';
import { Container, Graphics } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { viewAngle, viewElevation, type PlacedPart } from './modular/assembly';
import { omkLayer } from './omk-paint';
import { gpuModelOf } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { releaseHrmzResources } from './hrmz-resources';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

const movingPart = (id: string) => id.includes(':wheel-spokes:');
type Entry = ReturnType<typeof build>;
type Model = {
  kind: string;
  parts: (v: Vehicle, s: GameState) => PlacedPart[];
  pose: (s: GameState, v: Vehicle) => { x: number; y: number; angle: number };
  bounds: (
    v: Vehicle,
    angle: number,
  ) => {
    left: number;
    right: number;
    top: number;
    bottom: number;
    rotation?: number;
  };
  movable?: (id: string) => boolean;
  animation?: (
    object: Container,
    parts: PlacedPart[],
    materials: MaterialPalette,
  ) => (s: GameState, v: Vehicle, yaw: number) => boolean;
  appearance?: (v: Vehicle, s: GameState) => string;
  doors?: (
    object: Container,
    parts: PlacedPart[],
    materials: MaterialPalette,
  ) => (yaw: number, doors?: CargoDoors) => boolean;
  lettering?: (object: Container, v: Vehicle) => void;
};
type Context = {
  model: Model;
  materials: MaterialPalette;
  wheels: WheelPhases;
  entries: Map<string, Entry>;
};

export function rigidWagonScene(
  materials: MaterialPalette,
  wheels: WheelPhases,
  model: Model,
) {
  const c: Context = { model, materials, wheels, entries: new Map() };
  return {
    place: (
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      s: GameState,
    ) => place(c, pool, v, selected, s),
    update: (s: GameState, _seconds: number, doors?: Map<string, CargoDoors>) =>
      tick(c, s, doors),
  };
}

function wheelLayers(
  object: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
) {
  return parts
    .filter((p) => movingPart(p.id))
    .map((p) => {
      const layer = omkLayer([p], palette, false);
      object.addChild(layer);
      return { layer, x: p.position.x };
    });
}

function build(
  { model, materials: palette }: Context,
  v: Vehicle,
  s: GameState,
) {
  const object = new Container({ label: 'vehicle:' + model.kind });
  const parts = model.parts(v, s);
  const doors = model.doors?.(object, parts, palette);
  const animate = model.animation?.(object, parts, palette);
  const fixed = (p: PlacedPart) =>
    !movingPart(p.id) &&
    !model.movable?.(p.id) &&
    !(doors && p.id.includes(':door:'));
  object.addChild(omkLayer(parts.filter(fixed), palette, false));
  const movers = wheelLayers(object, parts, palette);
  model.lettering?.(object, v);
  const marker = object.addChild(
    new Graphics({ label: model.kind + '-selection' }),
  );
  return {
    object: releaseHrmzResources(object),
    marker,
    view: '',
    movers,
    doors,
    animate,
    phase: NaN,
    yaw: NaN,
  };
}

function selection(
  e: Entry,
  model: Model,
  v: Vehicle,
  angle: number,
  selected: boolean,
) {
  e.marker.visible = selected;
  if (!selected) return;
  const key = `${angle}/${viewAngle()}/${viewElevation()}`;
  if (key === e.view) return;
  e.view = key;
  const b = model.bounds(v, angle);
  e.marker.rotation = b.rotation ?? 0;
  e.marker
    .clear()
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
  const { model } = c;
  const key = [
    model.kind,
    v.brakeCab,
    v.number,
    model.appearance?.(v, s),
    model.doors && v.load > 0,
  ].join(':');
  const object = pool.take(v.id, key, () => {
    const e = build(c, v, s);
    c.entries.set(v.id, e);
    return e.object;
  });
  const pose = model.pose(s, v);
  object.position.set(pose.x, pose.y);
  const entry = c.entries.get(v.id)!;
  if (turnObject(object, pose.angle)) entry.doors?.(pose.angle);
  entry.animate?.(s, v, pose.angle);
  roll(entry, pose.angle, c.wheels.phase(v.id));
  selection(entry, model, v, pose.angle, selected);
}

function tick(c: Context, s: GameState, doors?: Map<string, CargoDoors>) {
  let changed = false;
  for (const [id, e] of c.entries) {
    if (e.object.destroyed || !s.vehicles[id]) c.entries.delete(id);
    else {
      changed = roll(e, e.yaw, c.wheels.phase(id)) || changed;
      changed = e.animate?.(s, s.vehicles[id], e.yaw) || changed;
      changed = e.doors?.(e.yaw, doors?.get(id)) || changed;
    }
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
