import type { Part } from './modular/assembly';
import { STATION_PEOPLE } from './station-people-spec';
import type { StationPerson } from './station-people-spec';
export const STATION_PALETTES = {
  original: { label: 'Original', coat: 0, trousers: 0, hat: 0, ribbon: 0 },
  sand: {
    label: 'Sand / Braun',
    coat: 0x9a8b72,
    trousers: 0x6d6154,
    hat: 0x726656,
    ribbon: 0x89704f,
  },
  olive: {
    label: 'Oliv / Grau',
    coat: 0x7d8267,
    trousers: 0x535f55,
    hat: 0x60654f,
    ribbon: 0x717758,
  },
  burgundy: {
    label: 'Bordeaux / Braun',
    coat: 0x89636b,
    trousers: 0x624b55,
    hat: 0x66514f,
    ribbon: 0x6b495a,
  },
  slate: {
    label: 'Blaugrau',
    coat: 0x7c8b96,
    trousers: 0x505c6b,
    hat: 0x515e69,
    ribbon: 0x667587,
  },
} as const;
export type StationPalette = keyof typeof STATION_PALETTES;
export function stationPersonPalette(variant: string): StationPalette {
  const key = variant.split('--')[1]?.replace(/-no-luggage$/, '') ?? 'original';
  return Object.hasOwn(STATION_PALETTES, key)
    ? (key as StationPalette)
    : 'original';
}
export function recolorStationPerson(
  parts: Part[],
  kind: StationPerson,
  palette: StationPalette,
) {
  if (palette === 'original' || kind === 'stationmaster') return parts;
  const s = STATION_PEOPLE[kind],
    c = STATION_PALETTES[palette];
  const colors = new Map<number, number>([
    [s.coat, c.coat],
    [s.trousers, c.trousers],
    [0x4d4840, c.hat],
    [0x4a4741, c.hat],
    [0x726f5e, c.hat],
    [0x818775, c.coat],
    [0x747c6a, c.hat],
    [0x825568, c.ribbon],
    [0x9a6d7e, c.ribbon],
  ]);
  return parts.map((p) => ({
    ...p,
    shapes: p.shapes.map((shape) => ({
      ...shape,
      color: colors.get(shape.color) ?? shape.color,
    })),
  }));
}
