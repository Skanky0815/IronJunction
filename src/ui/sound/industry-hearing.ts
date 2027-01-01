import { A2_MODEL } from '../../shared/a2';
import {
  CARGO_DOOR_SECONDS,
  cargoDoorStates,
} from '../../simulation/cargo-doors';
import { transferPreview } from '../../test-levels/transfer-preview';
import { tankPumping } from '../../shared/tank-pumping';
import type { CargoOrder } from '../../shared/types';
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

function handling(o: CargoOrder, at: Point, emit: Emit, cattle: boolean) {
  if (o.commodity === 'Petroleum' || o.commodity === 'Teer') {
    emit(at, 'water', o.commodity === 'Teer' ? 0.32 : 0.56);
    emit(at, 'winch', 0.42, { rate: 0.63 });
    return;
  }
  if (o.commodity === 'Weißblech') return emit(at, 'cart', 0.6);
  if (o.commodity === 'Größere Fahrzeuge') return emit(at, 'cart', 0.8);
  if (o.commodity === 'Vieh') {
    const t = o.duration - o.remaining - CARGO_DOOR_SECONDS;
    if (t >= 0 && o.remaining > CARGO_DOOR_SECONDS && t % 12 < 3.6)
      emit(at, cattle ? 'cow' : 'sheep', 1, {
        offset: 0,
        rate: Math.floor(t / 12) % 2 ? 0.94 : 1,
      });
    return;
  }
  if (
    (o.commodity === 'Gebrannter Kalk' ||
      (o.operation === 'unload' &&
        ['Schotter', 'Kalkstein'].includes(o.commodity))) &&
    Math.min(o.remaining, o.duration - o.remaining) < 3
  )
    return;
  emit(at, cargoSound(o.commodity), 1);
}

function pumpConnected(s: GameState, o: CargoOrder) {
  if (o.commodity !== 'Petroleum' && o.commodity !== 'Teer') return true;
  return (
    tankPumping(1 - o.remaining / o.duration) &&
    !!cargoDoorStates(s).get(o.vehicleId)?.doorSide
  );
}

function loading(s: GameState, poses: Poses, emit: Emit) {
  for (const order of s.orders) {
    if (order.phase !== 'working') continue;
    const id = works(order.operation === 'load' ? order.from : order.to);
    const preview = __TEST_LEVELS__ && order.vehicleId === 'umschlag-probe';
    if (!id || (!preview && cargoWaitReason(s, order))) continue;
    const at = poses.find((p) => p.id === order.vehicleId && !p.offstage);
    if (!at || !pumpConnected(s, order)) continue;
    const crane = boardCraneOrder(s, order) || logCraneOrder(order);
    if (!crane)
      handling(
        order,
        at,
        emit,
        s.vehicles[order.vehicleId]?.model === A2_MODEL,
      );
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
  if (!order || !pumpConnected(s, order)) return;
  if (
    order.commodity === 'Vieh' &&
    s.vehicles[order.vehicleId]?.model === A2_MODEL
  )
    return 'cow';
  return cargoSound(order.commodity);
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
  loading(__TEST_LEVELS__ ? transferPreview(s) : s, poses, emit);
  return [...loudest.values()];
}
