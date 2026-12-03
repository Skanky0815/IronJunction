import { stationPorch } from './station-porch';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { stationMasonry } from './station-masonry';
import { stationOpenings } from './station-openings';
import { stationRoof } from './station-roof';

export const STATION_MODULES = {
  hall: { width: 7, depth: 8, floors: 2, rise: 2.2, frontGable: true },
  tower: { width: 7, depth: 8, floors: 3, rise: 2.2, frontGable: true },
  wing: { width: 6, depth: 7, floors: 2, rise: 1.65, frontGable: false },
  annex: { width: 4, depth: 7, floors: 1, rise: 1.2, frontGable: false },
} as const;
export type StationModuleKind = keyof typeof STATION_MODULES;
export type StationModule = {
  id: string;
  kind: StationModuleKind;
  x: number;
  left: boolean;
  right: boolean;
};
export const STATION_VARIANTS = {
  porch: [],
  small: ['hall', 'annex'],
  medium: ['wing', 'tower', 'annex'],
  large: ['annex', 'wing', 'tower', 'annex'],
  hall: ['hall'],
  tower: ['tower'],
  wing: ['wing'],
  annex: ['annex'],
} satisfies Record<string, StationModuleKind[]>;
export type StationVariant = keyof typeof STATION_VARIANTS;
export type StationOptions = { porch?: boolean };

export function stationModules(variant: StationVariant): StationModule[] {
  const kinds = STATION_VARIANTS[variant];
  let edge =
    -kinds.reduce((sum, kind) => sum + STATION_MODULES[kind].width, 0) / 2;
  return kinds.map((kind, i) => {
    const width = STATION_MODULES[kind].width;
    const x = edge + width / 2;
    edge += width;
    return {
      id: `station-${i}`,
      kind,
      x,
      left: i === 0,
      right: i === kinds.length - 1,
    };
  });
}
export function stationParts(
  variant: StationVariant,
  options: StationOptions = {},
): Part[] {
  return [
    { id: 'station', origin: point(), shapes: [] },
    ...stationModules(variant).flatMap(moduleParts),
    ...optionalPorch(variant, options),
  ];
}
function moduleParts(module: StationModule): Part[] {
  const d = STATION_MODULES[module.kind];
  return [
    {
      id: module.id,
      parent: 'station',
      origin: point(module.x),
      shapes: [],
      anchors: {
        west: point(-d.width / 2),
        east: point(d.width / 2),
        entrance: point(0, d.depth / 2 + 0.15, 0.38),
        roof: point(0, 0, 0.38 + d.floors * 3 + d.rise),
      },
    },
    ...stationMasonry(module),
    ...stationOpenings(module),
    ...stationRoof(module),
  ];
}
export function placedStationParts(
  variant: StationVariant,
  origin: Vec3,
  angle = 0,
  options: StationOptions = {},
) {
  return placeAssembly(
    { id: `station-${variant}`, parts: stationParts(variant, options) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, origin, angle),
    angle: p.angle + angle,
  }));
}

function optionalPorch(
  variant: StationVariant,
  options: StationOptions,
): Part[] {
  if (variant === 'porch') return stationPorch('station', point());
  if (!options.porch) return [];
  const modules = stationModules(variant);
  const target =
    modules.find((m) => m.kind === 'wing') ??
    modules.find((m) => ['hall', 'tower'].includes(m.kind));
  return target
    ? stationPorch(
        target.id,
        point(0, STATION_MODULES[target.kind].depth / 2 + 0.15),
      )
    : [];
}
