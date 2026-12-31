import { exhaustBeats } from '../shared/exhaust-beats';
import type { Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import { visibleNear } from './camera-transform';
import { insideEngineShed } from './depot-sites';
import type { ShedSite } from './depot-sites';
import { depotShedSite } from './world-view-depot';
import { working } from '../simulation/locomotive-condition';
import { forgetGearPhase, gearPhase } from './gear-phase';
import { sceneryEnabled } from './scene-mode';
import { createEmitters } from './steam/steam-emitters';
import type { LocoSteam } from './steam/steam-emitters';
import { createSteamField } from './steam/steam-field';
import type { SteamField } from './steam/steam-field';
import { steamPose } from './steam/steam-points';
import { BEATS_PER_TURN, detail } from './steam/steam-rules';
import type { SteamSurface } from './steam/steam-surface';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

export const AMBIENT_FRAME_MS = 50;
export const CULL_MARGIN = 45;

type Consist = GameState['consists'][number];
const openDrains = ({ cab }: Consist) =>
  cab ? cab.drainsOpen && cab.throttle > 0 : undefined;

export function locoSteam(
  s: GameState,
  v: Vehicle,
  time: number,
  visible: (p: { x: number; y: number }) => boolean,
  shed: ShedSite | null = null,
): LocoSteam | null {
  const consist = s.consists.find((c) => c.vehicleIds.includes(v.id)),
    pose = consist && !consist.offstage ? steamPose(s, v) : null;
  if (!consist || !pose || !working(v)) return null;
  const { axis, radius, ...points } = pose,
    forward = v.facing * consist.speed;
  return {
    ...points,
    axis,
    id: v.id,
    time,
    phase:
      (gearPhase(v.id) ?? ((-v.mileage * 1000) / radius) * v.facing) *
      (exhaustBeats(v.model) / BEATS_PER_TURN),
    speed: consist.speed,
    acceleration: consist.acceleration,
    velocity: { x: axis.x * forward, y: axis.y * forward },
    drains: openDrains(consist),
    coaling: consist.service?.kind === 'coal',
    sheltered: !!shed && insideEngineShed(points.chimney, shed),
    visible: visible(points.chimney),
  };
}

function locos(ctx: WorldContext, camera: Camera, s: GameState, time: number) {
  const visible = (p: { x: number; y: number }) =>
      visibleNear(camera.view, ctx.element, p, CULL_MARGIN),
    shed = depotShedSite(ctx.element),
    found: LocoSteam[] = [];
  for (const v of Object.values(s.vehicles)) {
    if (v.kind !== 'locomotive') continue;
    const loco = locoSteam(s, v, time, visible, shed);
    if (loco && camera.cab && loco.drains !== undefined) loco.visible = true;
    if (loco) found.push(loco);
  }
  return found;
}

function createPublisher(element: HTMLElement, field: SteamField) {
  let last = '';
  return (time: number, shown: LocoSteam[], lod: number) => {
    const stats = JSON.stringify({
      puffs: field.alive(time),
      emitted: field.emitted,
      locos: shown.length,
      visible: shown.filter((l) => l.visible).length,
      lod: Math.round(lod * 100) / 100,
    });
    if (stats === last) return;
    last = stats;
    element.dataset.steamStats = stats;
  };
}

export function createPacer(field: SteamField) {
  let ambientFrame = -Infinity;
  return (s: GameState, time: number, now = performance.now()) => {
    if (s.paused || !field.active(time)) return false;
    if (field.lively(time)) return true;
    if (now - ambientFrame < AMBIENT_FRAME_MS) return false;
    ambientFrame = now;
    return true;
  };
}

function prune(known: Set<string>, shown: LocoSteam[]) {
  const seen = new Set(shown.map((l) => l.id));
  for (const id of known)
    if (!seen.has(id)) {
      forgetGearPhase(id);
      known.delete(id);
    }
  for (const id of seen) known.add(id);
}

function switchSteam(
  surface: SteamSurface,
  field: SteamField,
  on: boolean,
  idle: () => void,
) {
  if (!on && surface.layer.visible) field.clear();
  surface.layer.visible = on;
  if (!on) idle();
  return on;
}

export function createSteam(
  ctx: WorldContext,
  camera: Camera,
  layer: Container,
  surface: SteamSurface | null,
) {
  if (!surface) return () => false;
  layer.addChild(surface.layer);
  const field = createSteamField(),
    emitters = createEmitters(field),
    publish = createPublisher(ctx.element, field),
    pace = createPacer(field),
    known = new Set<string>(),
    ambient = sceneryEnabled();
  let shown: LocoSteam[] = [];
  return (s: GameState, clock: number | null, on = true) => {
    const time = clock ?? s.time,
      lod = camera.cab ? 1 : detail(camera.view.scale);
    if (!switchSteam(surface, field, on, () => publish(time, [], lod)))
      return false;
    if (!s.paused) {
      shown = locos(ctx, camera, s, time);
      prune(known, shown);
      emitters.step(time, shown, { lod, ambient });
    }
    surface.show(field, time);
    publish(time, shown, lod);
    return pace(s, time);
  };
}
