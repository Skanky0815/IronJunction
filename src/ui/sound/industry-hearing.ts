import { industryFocusPoint } from '../../rendering/industry-focus';
import type { GameState, Point } from '../../shared/types';
import { cargoWaitReason } from '../../simulation/cargo';
import type { vehiclePoses } from '../../simulation/track';
import { placeSound, type Ears } from './sound-ears';

export type Works = 'saw' | 'mine';
type Loop = Works | 'timber' | 'gravel' | 'clock';
type Poses = ReturnType<typeof vehiclePoses>;
export type IndustrySound = {
  name: Loop;
  gain: number;
  pan: number;
  cutoff: number;
};

const reach = { saw: 200, mine: 300, timber: 80, gravel: 150 };
const level = { saw: 0.41, mine: 0.69, timber: 0.78, gravel: 0.75 };

export function works(id: string | null): Works | null {
  return id === 'saw' || id === 'mine' ? id : null;
}

function nearby(ears: Ears, at: Point, name: keyof typeof reach) {
  const d = Math.hypot(at.x - ears.at.x, at.y - ears.at.y);
  const fade = Math.min(1, (1 - d / reach[name]) * 4);
  if (fade <= 0) return;
  const { pan, gain, cutoff } = placeSound(ears, at);
  if (gain) return { name, pan, gain: gain * fade * level[name], cutoff };
}

function loading(s: GameState, ears: Ears, poses: Poses) {
  const loudest = new Map<string, IndustrySound>();
  for (const order of s.orders) {
    if (order.phase !== 'working') continue;
    const id = works(order.operation === 'load' ? order.from : order.to);
    if (!id || cargoWaitReason(s, order)) continue;
    const at = poses.find((p) => p.id === order.vehicleId && !p.offstage);
    if (!at) continue;
    const sound = nearby(ears, at, id === 'mine' ? 'gravel' : 'timber');
    if (sound && sound.gain > (loudest.get(id)?.gain ?? 0))
      loudest.set(id, sound);
  }
  return [...loudest.values()];
}

export function industrySounds(
  s: GameState,
  ears: Ears | null,
  poses: Poses,
  office: Works | null,
) {
  const sounds: IndustrySound[] = [];
  if (s.paused) return sounds;
  for (const site of s.economy.industries) {
    const name = works(site.id);
    if (!name) continue;
    const active = site.recipes[0]?.status === 'active';
    if (office === name) {
      sounds.push({ name: 'clock', gain: 0.28, pan: -0.2, cutoff: 4800 });
      if (active)
        sounds.push({ name, gain: level[name] * 0.42, pan: 0.12, cutoff: 950 });
    } else if (active && ears && !office) {
      const at = industryFocusPoint(s.network, name);
      const sound = at && nearby(ears, at, name);
      if (sound) sounds.push(sound);
    }
  }
  if (ears && !office) sounds.push(...loading(s, ears, poses));
  return sounds;
}
