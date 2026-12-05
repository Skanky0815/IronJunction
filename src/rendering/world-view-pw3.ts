import { vehiclePoses } from '../simulation/track';
import { stationPlatform } from './platform-station';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { ArtworkPose } from './vehicle-art-layout';
import { createPw3 } from './pw3-drawing';
import { updatePw3Motion } from './pw3-animation';
import { pw3VehicleBounds } from './pw3-vehicle';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

type Entry = { object: Container; door: number };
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
      pose: ArtworkPose,
    ) {
      const gpu = gpuActive(),
        angle = gpu ? 0 : g10Direction(pose.angle);
      const car = pool.take(v.id, `pw3:${angle}`, () => {
        const object = createPw3(materials, angle);
        object.addChild(selection(angle));
        entries.set(v.id, { object, door: entries.get(v.id)?.door ?? 0 });
        return object;
      });
      car.position.set(pose.x, pose.y);
      if (gpu) turnObject(car, pose.angle, PW3_MARKER);
      car.getChildByLabel('pw3-selection')!.visible = selected;
      updatePw3Motion(car, {
        door: entries.get(v.id)!.door,
        loaded: v.load > 0,
      });
    },
    update: (s: GameState, seconds: number) => animate(entries, s, seconds),
  };
}
function animate(entries: Map<string, Entry>, s: GameState, seconds: number) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    const c = s.consists.find((c) => c.vehicleIds.includes(id));
    const target = boarding(s, c?.id) ? 1 : 0,
      step = s.paused ? 0 : (Math.min(0.1, seconds) * s.speed) / 3;
    const door = c?.speed
      ? 0
      : e.door +
        Math.sign(target - e.door) * Math.min(step, Math.abs(target - e.door));
    if (door === e.door) continue;
    e.door = door;
    updatePw3Motion(e.object, {
      door,
      loaded: v.load > 0,
      side: platformSide(s, id),
    });
    changed = true;
  }
  return changed;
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
