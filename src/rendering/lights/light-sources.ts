export type Rgb = [number, number, number];
export type LightTone = 'gas' | 'electric' | 'oil' | 'tail';
export type LightSource = {
  x: number;
  y: number;
  z: number;
  tone: LightTone;
  aim?: { x: number; y: number };
};
type Look = {
  color: Rgb;
  reach: number;
  power: number;
  halo: number;
  shine: number;
};

export const LIGHT_LOOKS: Record<LightTone, Look> = {
  gas: {
    color: [1, 0.86, 0.55],
    reach: 9.5,
    power: 0.85,
    halo: 0.95,
    shine: 0.5,
  },
  electric: {
    color: [1, 0.78, 0.44],
    reach: 10.5,
    power: 0.95,
    halo: 1,
    shine: 0.55,
  },
  oil: {
    color: [1, 0.74, 0.38],
    reach: 4.5,
    power: 0.3,
    halo: 0.5,
    shine: 0.6,
  },
  tail: {
    color: [1, 0.3, 0.2],
    reach: 2.5,
    power: 0.12,
    halo: 0.42,
    shine: 0.55,
  },
};

export const WINDOW_LIGHT = {
  color: [1, 0.74, 0.42] as Rgb,
  reach: 4.2,
  power: 0.11,
  stand: 0.45,
  minArea: 0.16,
  fullArea: 0.9,
};

export const LAMP_HEAD = 3.5;
export const FALLOFF_CORE = 3;
export const LIGHT_WRAP = 0.22;
export const LIGHT_ABOVE = 1;
export const GROUND_SHARE = 0.4;
export const MODEL_GAIN = 0.7;

export function lightFalloff(distance: number, reach: number) {
  const u = distance / reach;
  if (u >= 1) return 0;
  const edge = 1 - u * u;
  return (edge * edge) / (1 + FALLOFF_CORE * FALLOFF_CORE * u * u);
}

export const FALLOFF_GLSL = `
float lightFalloff(float u) {
  float edge = max(0.0, 1.0 - u * u);
  return edge * edge / (1.0 + ${(FALLOFF_CORE * FALLOFF_CORE).toFixed(1)} * u * u);
}`;

type Vec3 = { x: number; y: number; z: number };

export function lightFacing(normal: Vec3, toLight: Vec3) {
  const length = Math.hypot(toLight.x, toLight.y, toLight.z) || 1,
    facing =
      (normal.x * toLight.x + normal.y * toLight.y + normal.z * toLight.z) /
      length;
  return LIGHT_WRAP + (1 - LIGHT_WRAP) * Math.max(0, facing);
}

export function windowPower(area: number) {
  if (area < WINDOW_LIGHT.minArea) return 0;
  return WINDOW_LIGHT.power * Math.min(1, area / WINDOW_LIGHT.fullArea);
}

const keyOf = (s: LightSource) =>
  `${s.tone}${s.x.toFixed(2)},${s.y.toFixed(2)},${s.z.toFixed(2)},${s.aim?.x.toFixed(2)},${s.aim?.y.toFixed(2)}`;

export function createLightSet() {
  const fixed: LightSource[] = [];
  let moving: LightSource[] = [],
    version = 0,
    key = '';
  return {
    fixed,
    moving: () => moving,
    version: () => version,
    add(sources: LightSource[]) {
      if (!sources.length) return;
      fixed.push(...sources);
      version++;
    },
    move(sources: LightSource[]) {
      const next = sources.map(keyOf).join(';');
      if (next === key) return false;
      moving = sources;
      key = next;
      version++;
      return true;
    },
  };
}
export type LightSet = ReturnType<typeof createLightSet>;
