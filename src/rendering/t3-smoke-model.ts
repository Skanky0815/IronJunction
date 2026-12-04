import { point, transform } from './modular/assembly';
import { T3 } from './t3-spec';
import { t3CrankPhase } from './t3-kinematics';

export const T3_SMOKE_OUTLET = point(2.46, 0, 4.008);
export type T3SmokeState = { time: number; speed: number; load: number };
export type T3SmokePuff = {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: number;
};
function smokeSettings(state: T3SmokeState) {
  const running = Math.abs(state.speed) > 0.01,
    heavy = running && state.load > 0.7,
    direction = state.speed < 0 ? -1 : 1;
  return {
    running,
    heavy,
    direction,
    frequency: running
      ? Math.abs(state.speed) / T3.radius / (Math.PI / 2)
      : 1.4,
    offset: running ? (-direction * t3CrankPhase(1)) / (Math.PI / 2) : 0,
    life: running ? (heavy ? 3 : 2.4) : 2.8,
  };
}
type Settings = ReturnType<typeof smokeSettings>;
export function t3SmokePuffs(
  state: T3SmokeState,
  angle: number,
  side: boolean,
) {
  const settings = smokeSettings(state),
    { frequency, offset, life } = settings,
    latest = Math.floor(state.time * frequency + offset);
  return Array.from({ length: 12 }, (_, i) => {
    const index = latest - i,
      born = (index - offset) / frequency,
      age = state.time - born;
    return age >= 0 && age < life
      ? Array.from({ length: 3 }, (_, lobe) =>
          smokePuff(age, index * 3 + lobe, settings, angle, side),
        )
      : [];
  }).flat();
}
function smokePosition(age: number, seed: number, s: Settings, angle: number) {
  const phase = seed * 2.399963,
    spread = age * (s.running ? 0.17 : 0.09),
    x =
      T3_SMOKE_OUTLET.x +
      T3.center -
      (s.running ? s.direction * age * 0.65 : 0),
    z = T3_SMOKE_OUTLET.z + age * (s.running ? 1.05 : 0.55);
  return transform(
    point(
      x + Math.cos(phase) * spread,
      Math.sin(phase) * spread,
      z + Math.sin(age * 2 + phase) * spread * 0.4,
    ),
    point(),
    angle,
  );
}
function smokePuff(
  age: number,
  seed: number,
  s: Settings,
  angle: number,
  side: boolean,
): T3SmokePuff {
  const p = smokePosition(age, seed, s, angle),
    fade = Math.pow(1 - age / s.life, 1.3),
    color = s.heavy
      ? seed % 2
        ? 0x303330
        : 0x171b18
      : s.running
        ? 0xf3f3ed
        : 0x838981;
  return {
    x: p.x + age * 0.06,
    y: (side ? 0 : p.y) - p.z * (side ? 1 : 0.55),
    radius: 0.11 + age * (s.heavy ? 0.36 : s.running ? 0.3 : 0.18),
    alpha: (s.heavy ? 0.55 : s.running ? 0.4 : 0.15) * fade,
    color,
  };
}
