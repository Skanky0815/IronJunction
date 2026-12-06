import { vehiclePoses } from '../simulation/track';
import { stationPlatform } from './platform-station';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import { createPw3 } from './pw3-drawing';
import { updatePw3Motion } from './pw3-animation';
import { pw3VehicleBounds } from './pw3-vehicle';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

type Entry = { object: Container; door: number; phase: number; last: number };
const PW3_MARKER = {
  label: 'pw3-selection',
  draw: (a: number) => selection(a),
};
export function createWorldPw3(materials: MaterialPalette) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
    ) {
      const gpu = gpuActive(),
        angle = gpu ? 0 : g10Direction(pose.angle);
      const car = pool.take(v.id, `pw3:${angle}`, () =>
        build(materials, entries, v, angle),
      );
      car.position.set(pose.x, pose.y);
      if (gpu) turnObject(car, pose.angle, PW3_MARKER);
      car.getChildByLabel('pw3-selection')!.visible = selected;
      const entry = entries.get(v.id)!;
      updatePw3Motion(car, {
        door: entry.door,
        loaded: v.load > 0,
        wheelAngle: entry.phase,
      });
    },
    update: (s: GameState, seconds: number) => animate(entries, s, seconds),
  };
}
function build(
  materials: MaterialPalette,
  entries: Map<string, Entry>,
  v: Vehicle,
  angle: number,
) {
  const object = createPw3(materials, angle);
  object.addChild(selection(angle));
  const old = entries.get(v.id);
  entries.set(v.id, {
    object,
    door: old?.door ?? 0,
    phase: old?.phase ?? 0,
    last: old?.last ?? v.mileage,
  });
  return object;
}
function animate(entries: Map<string, Entry>, s: GameState, seconds: number) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    const turned = turnWheels(e, v);
    const c = s.consists.find((c) => c.vehicleIds.includes(id));
    const target = boarding(s, c?.id) ? 1 : 0,
      step = s.paused ? 0 : (Math.min(0.1, seconds) * s.speed) / 3;
    const door = c?.speed
      ? 0
      : e.door +
        Math.sign(target - e.door) * Math.min(step, Math.abs(target - e.door));
    if (door === e.door && !turned) continue;
    const opened = door !== e.door;
    e.door = door;
    updatePw3Motion(e.object, {
      door,
      loaded: v.load > 0,
      wheelAngle: e.phase,
      ...(opened && { side: platformSide(s, id) }),
    });
    changed = true;
  }
  return changed;
}
function turnWheels(e: Entry, v: Vehicle) {
  const distance = Math.max(0, v.mileage - e.last) * 1000;
  e.last = v.mileage;
  if (distance === 0) return false;
  e.phase = (e.phase - (distance / 0.5) * v.facing) % (Math.PI * 2);
  return true;
}
const boarding = (s: GameState, consistId?: string) =>
  [s.passenger, s.counterPassenger].some(
    (p) =>
      p?.consistId === consistId &&
      p?.phase === 'boarding' &&
      p.dwellRemaining > 3,
  );
function selection(angle: number) {
  const b = pw3VehicleBounds(angle);
  const marker = new Graphics()
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = 'pw3-selection';
  return marker;
}

function platformSide(s: GameState, id: string): 1 | -1 {
  const pose = vehiclePoses(s).find((p) => p.id === id);
  if (!pose) return 1;
  const far = (p: { x: number; y: number }) =>
    Math.hypot(p.x - pose.x, p.y - pose.y);
  const nearest = stationPlatform(s.network)
    .filter((p) => p.kind.startsWith('gravel'))
    .map((p) => p.origin)
    .reduce((best, p) => (far(p) < far(best) ? p : best));
  const lateral =
    -Math.sin(pose.angle) * (nearest.x - pose.x) +
    Math.cos(pose.angle) * (nearest.y - pose.y);
  return lateral >= 0 ? 1 : -1;
}
