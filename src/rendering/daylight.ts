type Rgb = [number, number, number];
type Key = {
  hour: number;
  tint: Rgb;
  direct: number;
  elevation: number;
  turn: number;
};
export type Daylight = {
  tint: Rgb;
  direct: number;
  sun: Rgb;
  lamps: number;
  glow: number;
};

const NOON_SUN: Rgb = [-0.4, -0.5, 0.76];
const NOON_ELEVATION = Math.atan2(
  NOON_SUN[2],
  Math.hypot(NOON_SUN[0], NOON_SUN[1]),
);
const NOON_AZIMUTH = Math.atan2(NOON_SUN[1], NOON_SUN[0]);
const DEG = Math.PI / 180;
const HIGH = NOON_ELEVATION / DEG;
const NIGHT: Omit<Key, 'hour'> = {
  tint: [0.4, 0.45, 0.68],
  direct: 0,
  elevation: -20,
  turn: 0,
};

const KEYS: Key[] = [
  { hour: 5.5, ...NIGHT, turn: -90 },
  {
    hour: 7,
    tint: [0.6, 0.56, 0.7],
    direct: 0.25,
    elevation: 2,
    turn: -80,
  },
  {
    hour: 8,
    tint: [0.92, 0.8, 0.72],
    direct: 0.6,
    elevation: 12,
    turn: -66,
  },
  {
    hour: 10,
    tint: [1, 0.95, 0.88],
    direct: 0.9,
    elevation: 32,
    turn: -36,
  },
  {
    hour: 12,
    tint: [1, 1, 1],
    direct: 1,
    elevation: HIGH,
    turn: 0,
  },
  {
    hour: 14,
    tint: [1, 1, 1],
    direct: 1,
    elevation: HIGH,
    turn: 0,
  },
  {
    hour: 16,
    tint: [1.06, 0.97, 0.82],
    direct: 1,
    elevation: 30,
    turn: 34,
  },
  {
    hour: 17.5,
    tint: [1.14, 0.9, 0.62],
    direct: 1,
    elevation: 15,
    turn: 56,
  },
  {
    hour: 18.5,
    tint: [1.04, 0.68, 0.48],
    direct: 0.75,
    elevation: 6,
    turn: 68,
  },
  {
    hour: 19.25,
    tint: [0.76, 0.6, 0.66],
    direct: 0.2,
    elevation: 0,
    turn: 76,
  },
  {
    hour: 20,
    tint: [0.52, 0.52, 0.72],
    direct: 0,
    elevation: -8,
    turn: 84,
  },
  { hour: 20.75, ...NIGHT, turn: 90 },
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function keyAt(hour: number): Omit<Key, 'hour'> {
  const after = KEYS.findIndex((k) => k.hour > hour);
  if (after <= 0) return NIGHT;
  const a = KEYS[after - 1],
    b = KEYS[after],
    t = (hour - a.hour) / (b.hour - a.hour);
  return {
    tint: a.tint.map((v, i) => mix(v, b.tint[i], t)) as Rgb,
    direct: mix(a.direct, b.direct, t),
    elevation: mix(a.elevation, b.elevation, t),
    turn: mix(a.turn, b.turn, t),
  };
}

function sunVector(elevation: number, turn: number): Rgb {
  const e = Math.max(elevation, 1) * DEG,
    a = NOON_AZIMUTH + turn * DEG,
    length = Math.hypot(...NOON_SUN);
  return [
    Math.cos(e) * Math.cos(a) * length,
    Math.cos(e) * Math.sin(a) * length,
    Math.sin(e) * length,
  ];
}

const LAMPS: [number, number][] = [
  [0, 0.45],
  [5.5, 0.4],
  [7.5, 0],
  [18.25, 0],
  [19.25, 0.2],
  [20.25, 0.45],
  [21, 0.55],
  [24, 0.45],
];

function lampsAt(hour: number) {
  const after = LAMPS.findIndex(([h]) => h > hour),
    [h0, a] = LAMPS[after - 1],
    [h1, b] = LAMPS[after];
  return mix(a, b, (hour - h0) / (h1 - h0));
}

function glowOf(tint: Rgb) {
  const brightness = (tint[0] + tint[1] + tint[2]) / 3;
  return Math.min(1, Math.max(0, (1 - brightness) / 0.45));
}

export function hourOfDay(seconds: number) {
  return (((seconds % 86400) + 86400) % 86400) / 3600;
}

export function daylightAt(seconds: number): Daylight {
  const hour = hourOfDay(seconds),
    k = keyAt(hour);
  return {
    tint: k.tint,
    direct: k.direct,
    sun: sunVector(k.elevation, k.turn),
    lamps: lampsAt(hour),
    glow: glowOf(k.tint),
  };
}

export const NOON = daylightAt(13 * 3600);

export function parseHour(raw: string) {
  const [h, m = '0'] = raw.replace(',', '.').split(':');
  const hour = Number(h) + Number(m) / 60;
  return h.trim() && Number.isFinite(hour) ? hour : null;
}
