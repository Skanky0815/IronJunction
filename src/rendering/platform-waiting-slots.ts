import { STATION_PALETTES } from './station-people-palette';
import type { StationPalette } from './station-people-palette';
import { point, transform } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import {
  PLATFORM_HEIGHT,
  PLATFORM_WIDTH,
  PLATFORM_SEGMENT,
} from './platform-deck';
import { PLATFORM_OBJECTS } from './platform-model';
import type { PlatformPlacement } from './platform-model';
import { platformWaitingAnchors } from './platform-waiting-layout';
import type { StationPerson } from './station-people-spec';
export type WaitingSlot = {
  id: string;
  position: Vec3;
  angle: number;
  positions?: Vec3[];
};
export type WaitingPerson = WaitingSlot & {
  kind: StationPerson;
  luggage: boolean;
  palette: StationPalette;
};
const HEADINGS = [-110, -70, -40, -15, 15, 40, 70, 110, 180];
const PALETTES = Object.keys(STATION_PALETTES) as StationPalette[];
const GUESTS: StationPerson[] = [
  'traveller',
  'lady',
  'countrywoman',
  'worker',
  'child',
];
export function platformWaitingSlots(
  placements: PlatformPlacement[],
): WaitingSlot[] {
  const obstacles = placements.filter((p) =>
    ['bench', 'hut', 'lamp', 'crossing'].includes(p.kind),
  );
  return placements
    .filter((p) => p.kind === 'paved' || p.kind === 'gravel')
    .flatMap((p) =>
      Object.entries(
        platformWaitingAnchors(
          PLATFORM_HEIGHT,
          PLATFORM_WIDTH,
          PLATFORM_SEGMENT,
        ),
      )
        .map(([key, local]) => waitingSlot(p, key, local, obstacles))
        .filter((slot) => !obstacles.some((o) => obstructed(slot.position, o))),
    );
}
function obstructed(p: Vec3, obstacle: PlatformPlacement) {
  const q = transform(
    point(p.x - obstacle.origin.x, p.y - obstacle.origin.y),
    point(),
    -obstacle.angle,
  );
  const [width, depth] = PLATFORM_OBJECTS[obstacle.kind].size;
  return Math.abs(q.x) < width / 2 + 0.6 && Math.abs(q.y) < depth / 2 + 0.6;
}
export function waitingPeople(
  slots: WaitingSlot[],
  count: number,
  seed: string,
): WaitingPerson[] {
  const amount = Number.isFinite(count)
    ? Math.min(slots.length, Math.max(0, Math.floor(count)))
    : 0;
  return slots
    .map((slot) => ({ slot, rank: stableHash(`${seed}/${slot.id}`) }))
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        (a.slot.id < b.slot.id ? -1 : a.slot.id > b.slot.id ? 1 : 0),
    )
    .slice(0, amount)
    .map(({ slot }) => ({
      ...slot,
      position: waitingPosition(slot, seed),
      kind: GUESTS[stableHash(`${seed}/${slot.id}/kind`) % GUESTS.length],
      palette:
        PALETTES[stableHash(`${seed}/${slot.id}/palette`) % PALETTES.length],
      luggage: stableHash(`${seed}/${slot.id}/luggage`) % 100 < 45,
      angle:
        slot.angle +
        (HEADINGS[stableHash(`${seed}/${slot.id}/angle`) % HEADINGS.length] *
          Math.PI) /
          180,
    }));
}
function stableHash(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++)
    hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  return hash >>> 0;
}

function waitingSlot(
  p: PlatformPlacement,
  key: string,
  local: Vec3,
  obstacles: PlatformPlacement[],
): WaitingSlot {
  const position = transform(local, p.origin, p.angle);
  const offsets = [
    point(),
    ...[-0.45, -0.22, 0.19, 0.43].flatMap((x) =>
      [-0.15, 0.12].map((y) => point(x, y)),
    ),
  ];
  const positions = offsets
    .map((d) =>
      transform(
        point(local.x + d.x, local.y + d.y, local.z),
        p.origin,
        p.angle,
      ),
    )
    .filter((v) => !obstacles.some((o) => obstructed(v, o)));
  return {
    id: `${p.kind}:${p.origin.x}:${p.origin.y}:${p.origin.z}:${p.angle}:${key}`,
    position,
    angle: p.angle + (local.y > 0 ? Math.PI / 2 : -Math.PI / 2),
    positions,
  };
}
function waitingPosition(slot: WaitingSlot, seed: string) {
  const positions = slot.positions;
  return positions?.length
    ? positions[stableHash(`${seed}/${slot.id}/position`) % positions.length]
    : slot.position;
}
