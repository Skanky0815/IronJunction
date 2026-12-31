import { craneSource, craneSound, type CraneCue } from './crane-sound';
import { boardCraneOrder, logCraneOrder } from '../../simulation/point-loading';
import { quayWorld } from '../../levels/quay';
import { industryFocusPoint } from '../../rendering/industry-focus';
import type { GameState, IndustryState, Point } from '../../shared/types';
import { cargoWaitReason } from '../../simulation/cargo';
import type { vehiclePoses } from '../../simulation/track';
import { placeSound, type Ears } from './sound-ears';
import {
  cargoSound,
  profile,
  sources,
  works,
  type Activity,
  type Works,
} from './industry-profiles';

export { works, type Works } from './industry-profiles';

type Poses = ReturnType<typeof vehiclePoses>;
export type IndustrySound = {
  name: Activity | 'clock';
  gain: number;
  pan: number;
  cutoff: number;
  cue?: CraneCue;
};

function nearby(ears: Ears, at: Point, name: Activity, weight: number) {
  const [reach, level] = sources[name];
  const d = Math.hypot(at.x - ears.at.x, at.y - ears.at.y);
  const fade = Math.min(1, (1 - d / reach) * 4);
  if (fade <= 0) return;
  const { pan, gain, cutoff } = placeSound(ears, at);
  if (gain) return { name, pan, gain: gain * fade * level * weight, cutoff };
}

function loading(s: GameState, poses: Poses, emit: Emit) {
  for (const order of s.orders) {
    if (order.phase !== 'working') continue;
    const id = works(order.operation === 'load' ? order.from : order.to);
    if (!id || cargoWaitReason(s, order)) continue;
    const at = poses.find((p) => p.id === order.vehicleId && !p.offstage);
    if (!at) continue;
    const crane = boardCraneOrder(s, order) || logCraneOrder(order);
    if (!crane) emit(at, cargoSound(order.commodity), 1);
    else {
      const sound = craneSound(order);
      if (sound)
        emit(
          craneSource(s.network, at, order, sound.cue),
          sound.name,
          sound.weight,
          sound.cue,
        );
    }
  }
}

function producing(site: IndustryState) {
  if (site.id === 'saw') return site.recipes[0]?.status === 'active';
  return site.recipes.some((r) => r.status === 'active');
}

function indoorWork(s: GameState, site: IndustryState) {
  const order = s.orders.find(
    (o) =>
      o.phase === 'working' &&
      (o.operation === 'load' ? o.from : o.to) === site.id &&
      !cargoWaitReason(s, o),
  );
  return order && cargoSound(order.commodity);
}

function indoors(s: GameState, id: Works): IndustrySound[] {
  const site = s.economy.industries.find((i) => i.id === id);
  if (!site) return [];
  const { work, quay } = profile(id);
  const sounds: IndustrySound[] = [
    { name: 'clock', gain: 0.28, pan: -0.2, cutoff: 4800 },
  ];
  if (quay)
    sounds.push({ name: 'waterfront', gain: 0.14, pan: -0.35, cutoff: 1900 });
  const activity = producing(site) ? work : indoorWork(s, site);
  if (activity)
    sounds.push({
      name: activity,
      gain: sources[activity][1] * 0.42,
      pan: 0.12,
      cutoff: 950,
    });
  return sounds;
}

type Emit = (at: Point, name: Activity, weight: number, cue?: CraneCue) => void;

function shore(s: GameState, ears: Ears, emit: Emit) {
  const q = s.network.quay;
  if (!q) return;
  const x =
    (ears.at.x - q.start.x) * Math.cos(q.angle) +
    (ears.at.y - q.start.y) * Math.sin(q.angle);
  const nearest = Math.max(0, Math.min(q.length, x));
  emit(quayWorld(q, { x: nearest, y: 0 }), 'waterfront', 0.65);
}

function yards(s: GameState, emit: Emit) {
  for (const site of s.economy.industries) {
    const id = works(site.id);
    if (!id || !producing(site)) continue;
    const { work } = profile(id);
    const at = industryFocusPoint(s.network, id);
    if (!at) continue;
    emit(at, work, id === 'saw' || id === 'mine' ? 1 : 0.52);
  }
}

export function industrySounds(
  s: GameState,
  ears: Ears | null,
  poses: Poses,
  office: Works | null,
) {
  if (s.paused) return [];
  if (office) return indoors(s, office);
  if (!ears) return [];
  const loudest = new Map<Activity, IndustrySound>();
  const emit: Emit = (at, name, weight, cue) => {
    const sound = nearby(ears, at, name, weight);
    if (sound && sound.gain > (loudest.get(name)?.gain ?? 0))
      loudest.set(name, cue ? { ...sound, cue } : sound);
  };
  shore(s, ears, emit);
  yards(s, emit);
  loading(s, poses, emit);
  return [...loudest.values()];
}
