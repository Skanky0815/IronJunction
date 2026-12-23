import { S36, type S36Unit } from '../shared/s36-geometry';
import type { GameState, Vehicle } from '../shared/types';
import { renderPartPoses } from './vehicle-grade';
import { publishGearPhase } from './gear-phase';
import { seatLoco } from './loco-plate-lettering';
import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { ModelLayer } from './model-layer';
import { placedS36, signs } from './s36-model';
import { s36Selection } from './s9-vehicle';
import {
  initialT11Motion,
  t11GameMotion,
  type T11GameMotion,
} from './t11-game-motion';
import { bogieTrackPose } from './cc-track-pose';
import { point, transform } from './modular/assembly';
import { workshopTiming } from './workshop-animation';
import { workshopMaterials } from './workshop-materials';
import { poseAssembly } from './gpu/gpu-pose';
import { paintCoachLayer } from './compartment-coach-paint';

type Pose = ReturnType<typeof renderPartPoses>[number] & { partId: S36Unit };
type Entry = {
  object: Container;
  layer: ModelLayer;
  pose: Pose;
  angle: number;
  key: string;
  motion: T11GameMotion;
  sand: number;
};
type BogiePose = Pick<Pose, 'partId' | 'x' | 'y' | 'angle' | 'center'>;
export function s36Bogies(s: GameState, v: Vehicle, pose: BogiePose) {
  const pivots =
    pose.partId === 'engine'
      ? [
          [S36.leading, 1.075],
          [S36.trailing, 0.01],
        ]
      : [
          [S36.front, 0.775],
          [S36.rear, 0.775],
        ];
  return Object.fromEntries(
    pivots.map(([x, r]) => {
      const target = bogieTrackPose(s, v, r, x);
      const local = transform(
        point(target.x - pose.x, target.y - pose.y),
        point(),
        -pose.angle,
      );
      return [
        x,
        {
          x: local.x + pose.center,
          y: local.y,
          yaw: target.angle - pose.angle,
        },
      ];
    }),
  );
}
function service(e: Entry, s: GameState, v: Vehicle) {
  const dt = s.paused ? 0 : Math.max(0, s.time - (e.motion.time ?? s.time));
  const m = (e.motion = t11GameMotion(e.motion, v, s, S36.radius));
  const c = s.consists.find((c) => c.vehicleIds.includes(v.id));
  const sand = c?.service?.kind === 'sand';
  e.sand = m.speed
    ? 0
    : Math.max(0, Math.min(1, e.sand + (sand ? dt : -dt) / 2.5));
  const timing = workshopTiming(s, v.id);
  return {
    water: m.water,
    sand: e.sand,
    fill: Math.min(1, Math.max(0, v.fuel / 8000)),
    cleaning: timing
      ? (11 * timing.elapsed) / (timing.elapsed + timing.remaining)
      : 0,
  };
}
function draw(e: Entry, s: GameState, v: Vehicle, palette: MaterialPalette) {
  const motion = service(e, s, v),
    { phase } = e.motion;
  const key = JSON.stringify([e.pose.x, e.pose.y, e.pose.angle, phase, motion]);
  if (key === e.key) return false;
  e.key = key;
  publishGearPhase(v.id, phase);
  const bogies = s36Bogies(s, v, e.pose);
  const parts = placedS36(
    e.angle,
    false,
    phase,
    'green',
    { ...motion, bogies },
    e.pose.partId,
  ).filter((q) => !q.id.startsWith('s36:hook:'));
  if (!gpuActive() || !poseAssembly(e.layer, parts, palette))
    paintCoachLayer(e.layer, parts, palette, false);
  return true;
}
function build(
  entries: Map<string, Entry>,
  id: string,
  v: Vehicle,
  pose: Pose,
  angle: number,
) {
  const object = new Container({ label: 'vehicle:s36' }),
    layer = new ModelLayer();
  object.addChild(layer, s36Selection(angle, pose.partId));
  signs(object, angle, false, pose.partId);
  const old = entries.get(id);
  entries.set(id, {
    object,
    layer,
    pose,
    angle,
    key: '',
    motion: old?.motion ?? initialT11Motion(v),
    sand: old?.sand ?? 0,
  });
  return object;
}
function placePart(
  pool: DisplayPool<Container>,
  entries: Map<string, Entry>,
  v: Vehicle,
  pose: Pose,
  selected: boolean,
  s: GameState,
  palette: MaterialPalette,
) {
  const angle = gpuActive() ? 0 : pose.angle,
    id = v.id + '/' + pose.partId;
  const object = pool.take(id, 's36:' + pose.partId + ':' + angle, () =>
    build(entries, id, v, pose, angle),
  );
  const entry = entries.get(id)!;
  entry.pose = pose;
  draw(entry, s, v, palette);
  seatLoco(object, pose, v.number);
  if (gpuActive())
    turnObject(object, pose.angle, {
      label: 's36-selection',
      draw: (a) => s36Selection(a, pose.partId),
    });
  object.getChildByLabel('s36-selection')!.visible = selected;
}
export function createWorldS36(materials: MaterialPalette) {
  const entries = new Map<string, Entry>(),
    palette = workshopMaterials(materials);
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      s: GameState,
    ) {
      for (const pose of renderPartPoses(s, v.id)) {
        if (pose.partId === 'body' || pose.offstage) continue;
        placePart(
          pool,
          entries,
          v,
          { ...pose, partId: pose.partId },
          selected,
          s,
          palette,
        );
      }
    },
    update: (s: GameState) => update(entries, s, palette),
  };
}
function update(
  entries: Map<string, Entry>,
  s: GameState,
  palette: MaterialPalette,
) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[e.pose.id];
    if (!v || e.object.destroyed) entries.delete(id);
    else changed = draw(e, s, v, palette) || changed;
  }
  return changed;
}
