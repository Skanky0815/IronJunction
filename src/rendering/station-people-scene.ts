import { point } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { placedStationPerson } from './station-people-model';
import { placedPlatformParts } from './platform-model';
import type { PlatformPlacement } from './platform-model';
import { placedCoachParts } from './compartment-coach-model';
import { platformWaitingSlots, waitingPeople } from './platform-waiting-slots';
import { box } from './platform-primitives';
const PLATFORM: PlatformPlacement[] = [
  ...[-5, 5].map((x) => ({
    kind: 'paved' as const,
    origin: point(x),
    angle: 0,
  })),
  { kind: 'bench', origin: point(-6.5, -1, 0.38), angle: 0 },
  { kind: 'lamp', origin: point(8, -1, 0.38), angle: 0 },
];
export function stationPeopleScene(variant = 'station-scene') {
  const slots = platformWaitingSlots(PLATFORM).filter(
    (s) => Math.hypot(s.position.x - 6.5, s.position.y - 0.6) > 1.4,
  );
  const count =
    variant === 'station-empty'
      ? 0
      : variant === 'station-full'
        ? slots.length
        : 6;
  const guests = waitingPeople(
    slots,
    count,
    variant === 'station-alternative' ? 'visit-2' : 'visit-1',
  );
  return [
    ...PLATFORM.flatMap(placedPlatformParts),
    ...sceneCoach(),
    ...guestParts(guests),
    ...placedStationPerson('stationmaster', point(6.5, 0.6, 0.38), 1.4),
    ...slotMarkers(variant, slots, guests),
  ];
}
function slotMarker(
  position: { x: number; y: number; z: number },
  index: number,
  occupied: boolean,
): PlacedPart {
  return {
    id: `waiting-slot:${index}`,
    origin: point(),
    position,
    angle: 0,
    shapes: [
      box(-0.2, -0.2, 0.006, 0.4, 0.4, 0.012, occupied ? 0xc49955 : 0x739c88),
    ],
  };
}

function guestParts(guests: ReturnType<typeof waitingPeople>) {
  return guests.flatMap((guest) =>
    placedStationPerson(
      guest.kind,
      guest.position,
      guest.angle,
      guest.luggage,
      guest.palette,
    ).map((p) => ({ ...p, id: `${guest.id}:${p.id}` })),
  );
}

function sceneCoach() {
  return placedCoachParts('c3').map((p) => ({
    ...p,
    position: point(p.position.x, p.position.y + 3.65, p.position.z),
  }));
}

function slotMarkers(
  variant: string,
  slots: ReturnType<typeof platformWaitingSlots>,
  guests: ReturnType<typeof waitingPeople>,
) {
  return variant === 'station-slots'
    ? slots.map((slot, i) =>
        slotMarker(
          guests.find((g) => g.id === slot.id)?.position ?? slot.position,
          i,
          guests.some((g) => g.id === slot.id),
        ),
      )
    : [];
}
