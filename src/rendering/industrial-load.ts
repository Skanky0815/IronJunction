import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { deckSupports, type FlatDeck } from './cargo-deck';
import type { PartOf } from './cargo-bed';
import { roadTruck } from './road-truck-load';

const kinds = {
  Schienen: 'rails',
  Stahlprofile: 'profiles',
  'Größere Fahrzeuge': 'vehicles',
  Maschinen: 'machines',
} as const;
export type IndustrialLoad = (typeof kinds)[keyof typeof kinds];
export function industrialKind(cargo: string) {
  return Object.hasOwn(kinds, cargo)
    ? kinds[cargo as keyof typeof kinds]
    : undefined;
}
export function industrial(load: unknown): load is IndustrialLoad {
  return Object.values(kinds).some((k) => k === load);
}
const iron = 0x343936,
  wood = 0x99774d;
export function sections(d: FlatDeck, rails: boolean, layers = rails ? 3 : 2) {
  const l = d.halfLength,
    w = rails ? 0.14 : 0.27,
    n = rails ? 12 : 7,
    h = rails ? 0.16 : 0.245;
  return Array.from({ length: layers }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const y = (j - (n - 1) / 2) * (rails ? 0.174 : 0.302),
        z = d.floor + i * h;
      const flange = (b: number, depth: number, color: number) =>
        box(-l, y - depth / 2, b, 2 * l, depth, 0.032, color);
      return [
        flange(z, w, 0x535b5c),
        box(-l, y - 0.018, z + 0.032, 2 * l, 0.036, h - 0.064, iron),
        flange(z + h - 0.032, rails ? 0.067 : w, rails ? 0x959993 : 0x5f686a),
      ];
    }).flat(),
  ).flat();
}
export function straps(d: FlatDeck, rails: boolean) {
  const z = d.floor + (rails ? 0.48 : 0.49) + 0.013;
  return [-0.8, -0.25, 0.25, 0.8].flatMap((a) => {
    const x = a * d.halfLength;
    return [
      tube(p(x, -1.09, z), p(x, 1.09, z), 0.022, iron),
      ...[-1, 1].map((s) =>
        tube(p(x, s * 1.09, z), p(x, s * 1.24, d.floor - 0.12), 0.022, iron),
      ),
    ];
  });
}
export function engine(x: number, z: number, secured = true) {
  const paint = 0x415e54,
    brass = 0xb08b50;
  const wheel = (r: number, y: number) =>
    p(x + 0.66 + Math.cos(r) * 0.61, y, z + 0.85 + Math.sin(r) * 0.61);
  return [
    box(x - 1.42, -0.8, z, 2.84, 1.6, 0.24, iron),
    box(x - 0.59, -0.57, z + 0.24, 1.65, 1.14, 0.6, paint),
    tube(p(x - 1.12, 0, z + 0.24), p(x - 1.12, 0, z + 1.41), 0.36, paint),
    ...[0.31, 1.29].map((h) =>
      tube(p(x - 1.12, 0, z + h), p(x - 1.12, 0, z + h + 0.08), 0.39, brass),
    ),
    tube(p(x + 0.66, -0.91, z + 0.85), p(x + 0.66, 0.91, z + 0.85), 0.13, iron),
    ...[-0.78, 0.78].flatMap((y) =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (i * Math.PI) / 8;
        return [
          tube(wheel(a, y), wheel(a + Math.PI / 8, y), 0.065, paint),
          ...(i % 2
            ? []
            : [tube(p(x + 0.66, y, z + 0.85), wheel(a, y), 0.032, iron)]),
        ];
      }).flat(),
    ),
    ...(secured ? ties(x, z) : []),
  ];
}
function ties(x: number, z: number) {
  return [
    ...[-1, 1].flatMap((s) => [
      tube(
        p(x - s * 0.95, -0.35, z + (s > 0 ? 1.38 : 0.83)),
        p(x - s * 0.95, 0.35, z + (s > 0 ? 1.38 : 0.83)),
        0.022,
        iron,
      ),
      box(x - 1.45, s * 0.86 - 0.05, z, 2.9, 0.1, 0.16, wood),
      tube(
        p(x - s * 1.3, -1.07, z),
        p(x - s * 0.95, -0.35, z + (s > 0 ? 1.38 : 0.83)),
        0.022,
        iron,
      ),
      tube(
        p(x - s * 1.3, 1.07, z),
        p(x - s * 0.95, 0.35, z + (s > 0 ? 1.38 : 0.83)),
        0.022,
        iron,
      ),
    ]),
  ];
}
export function industrialParts(
  d: FlatDeck,
  kind: IndustrialLoad,
  part: PartOf,
) {
  if (kind === 'profiles' || kind === 'rails') {
    const rails = kind === 'rails';
    return [
      deckSupports(d, part),
      part('cargo:' + kind, sections(d, rails)),
      part('cargo:lashings', straps(d, rails)),
    ];
  }
  return [
    part('cargo:' + kind, [...runners(d), ...units(d, kind === 'vehicles')]),
  ];
}
function runners(d: FlatDeck) {
  return d.halfLength > 5
    ? [-0.88, 0.88].map((y) =>
        box(
          -d.halfLength,
          y - 0.145,
          1.3,
          2 * d.halfLength,
          0.29,
          0.12,
          wood,
          'timber',
        ),
      )
    : [];
}
function units(d: FlatDeck, truck: boolean) {
  const n = Math.max(1, Math.floor((2 * d.halfLength) / (truck ? 5.15 : 3.26)));
  const spacing = (2 * d.halfLength) / n,
    z = d.halfLength > 5 ? 1.42 : d.floor - 0.1;
  return Array.from({ length: n }, (_, i) => {
    const x = (i - (n - 1) / 2) * spacing;
    return truck
      ? roadTruck(x, z)
      : [
          ...[-1, 1].map((s) =>
            box(x + s - 0.1, -1.1, z, 0.2, 2.2, 0.12, wood, 'timber'),
          ),
          ...engine(x, z + 0.12),
        ];
  }).flat();
}
