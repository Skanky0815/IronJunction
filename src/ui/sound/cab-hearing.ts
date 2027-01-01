import type { CabLook } from '../../rendering/world-view-types';
import { activeProfile, type CabId } from '../../shared/cab-profile';
import type { Cab, GameState } from '../../shared/types';
import type { CabTake } from './recorded-cab';

const heavyTank = { wind: 0.93, rattle: 0.92, pitch: 0.86 };
const character = {
  t3: { wind: 1.12, rattle: 1.12, pitch: 1.08 },
  t11: { wind: 0.83, rattle: 0.73, pitch: 1 },
  t161: heavyTank,
  t161el: heavyTank,
} satisfies Record<CabId, { wind: number; rattle: number; pitch: number }>;

export const SHOVEL_KG = 3;
export type CabFrame = Pick<
  Cab,
  'locomotiveId' | 'direction' | 'throttle' | 'brake' | 'locoBrake'
> & {
  fuel: number;
  time: number;
  model: CabId;
  speed: number;
};
export function cabFrame(state: GameState): CabFrame | undefined {
  const train = state.consists.find((c) => c.cab);
  if (!train?.cab || state.paused) return;
  const cab = train.cab;
  const profile = activeProfile(state, cab);
  return {
    ...cab,
    model: profile.id,
    fuel: state.vehicles[cab.locomotiveId].fuel,
    time: state.time,
    speed: train.speed,
  };
}

export type ActionSound = Exclude<CabTake, 'fire' | 'wind' | 'fittings'>;
export function cabChanges(before: CabFrame | undefined, now: CabFrame) {
  const events: ActionSound[] = [];
  if (
    !before ||
    before.locomotiveId !== now.locomotiveId ||
    now.time < before.time ||
    now.time - before.time > 5
  )
    return events;
  if (now.direction !== before.direction) events.push('notch');
  if (now.throttle !== before.throttle) events.push('regulator');
  if (now.brake !== before.brake || now.locoBrake !== before.locoBrake)
    events.push('brakeValve');
  if (
    now.fuel > 0 &&
    Math.ceil(now.fuel / SHOVEL_KG) < Math.ceil(before.fuel / SHOVEL_KG)
  )
    events.push('stoke');
  return events;
}

export function cabMix(frame: CabFrame, look: CabLook, stoking: boolean) {
  const { wind, rattle, pitch } = character[frame.model];
  const motion = Math.min(1, frame.speed / 8);
  const outside = !!look.side;
  const fire = look.seat === 'firebox' ? 0.115 : 0.052;
  return {
    fire: {
      gain:
        frame.fuel > 0 ? fire * (stoking ? 1.75 : 1) * (outside ? 0.36 : 1) : 0,
      rate: pitch,
    },
    wind: {
      gain: motion * wind * (outside ? 0.24 : 0.084),
      rate: 0.78 + 0.38 * motion,
    },
    fittings: {
      gain: Math.sqrt(motion) * rattle * (outside ? 0.13 : 0.32),
      rate: pitch * (0.68 + 0.6 * motion),
    },
  };
}
