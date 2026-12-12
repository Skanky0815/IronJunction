import { accessDeckPart } from './platform-access';
export { stationPlatform } from './platform-station';
import { crossingPart } from './platform-crossing';
import { placeAssembly, transform } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { deckPart, rampPart } from './platform-deck';
import { benchPart, lampPart } from './platform-furniture';
import { hutParts } from './platform-hut';

export const PLATFORM_OBJECTS = {
  'gravel-access': {
    label: 'Abgesenkter Zugang · Kies · 10 m',
    size: [10, 4, 0.38],
  },
  'paved-access': {
    label: 'Abgesenkter Zugang · Platten · 10 m',
    size: [10, 4, 0.38],
  },
  crossing: {
    label: 'Holzüberweg mit Rampen · 5 Bahnhofsgleise',
    size: [2, 34.7, 0.49],
  },
  gravel: { label: 'Segment · Kies · 10 m', size: [10, 4, 0.38] },
  paved: { label: 'Segment · Platten · 10 m', size: [10, 4, 0.38] },
  ramp: { label: 'Endrampe · 4 m', size: [4, 4, 0.38] },
  bench: { label: 'Holzbank · 2 m', size: [2, 0.6, 0.9] },
  hut: { label: 'Kleines Wärterhaus', size: [3.96, 3.08, 4.142] },
  lamp: { label: 'Mastlaterne', size: [0.52, 0.52, 3.94] },
} as const;
export type PlatformKind = keyof typeof PLATFORM_OBJECTS;
export type PlatformPlacement = {
  kind: PlatformKind;
  origin: Vec3;
  angle: number;
  lit?: boolean;
};

export const isPlatformDeck = (kind: PlatformKind) =>
  [
    'gravel',
    'paved',
    'ramp',
    'crossing',
    'gravel-access',
    'paved-access',
  ].includes(kind);

export function orderedPlatform(placements: PlatformPlacement[]) {
  return [...placements].sort(
    (a, b) =>
      Number(isPlatformDeck(b.kind)) - Number(isPlatformDeck(a.kind)) ||
      a.origin.y - b.origin.y,
  );
}

export function platformParts(kind: PlatformKind, lit = false) {
  const parts = kind === 'hut' ? hutParts() : [singlePlatformPart(kind, lit)];
  return placeAssembly({ id: `platform-${kind}`, parts }, {});
}
function singlePlatformPart(kind: PlatformKind, lit: boolean) {
  if (kind === 'gravel-access' || kind === 'paved-access')
    return accessDeckPart(kind === 'paved-access');
  if (kind === 'crossing') return crossingPart();
  if (kind === 'bench') return benchPart();
  if (kind === 'lamp') return lampPart(lit);
  if (kind === 'ramp') return rampPart();
  return deckPart(kind === 'paved');
}

export function placedPlatformParts(p: PlatformPlacement) {
  return platformParts(p.kind, p.lit).map((part) => ({
    ...part,
    position: transform(part.position, p.origin, p.angle),
    angle: part.angle + p.angle,
  }));
}
