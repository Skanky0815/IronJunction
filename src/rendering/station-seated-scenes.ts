import { point, assemblyAnchor } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { placedPlatformParts } from './platform-model';
import { BENCH_SEAT_HEIGHT } from './platform-furniture';
import { placedSeatedPerson } from './station-seated-model';
import { placedCoachParts } from './compartment-coach-model';
import { placedCoachSeats, COACH_SEAT_HEIGHT } from './compartment-coach-seats';
import { wagonClasses } from '../simulation/wagon-classes';
import type { StationPerson } from './station-people-spec';
import type { StationPalette } from './station-people-palette';
export function seatedBenchStudy(family = false) {
  const bench = placedPlatformParts({
    kind: 'bench',
    origin: point(),
    angle: 0,
  });
  const guests: [StationPerson, number, StationPalette][] = family
    ? [
        ['lady', -1, 'burgundy'],
        ['child', 0, 'sand'],
        ['traveller', 1, 'slate'],
      ]
    : [
        ['countrywoman', -1, 'olive'],
        ['worker', 1, 'original'],
      ];
  return [
    ...bench,
    ...guests.flatMap(([kind, i, palette]) =>
      placedSeatedPerson(
        kind,
        assemblyAnchor(bench, 'bench', `seat:${i}`)!,
        Math.PI / 2,
        palette,
        BENCH_SEAT_HEIGHT,
      ).map((p) => ({ ...p, id: `bench-guest:${i}:${p.id}` })),
    ),
  ];
}
export function seatedCoachStudy(cutaway: boolean) {
  const length = wagonClasses.find((c) => c.key === 'c3')!.length;
  const interior = placedCoachSeats(length),
    body = placedCoachParts('c3', 0, length);
  return [
    ...body.filter((p) => !cutaway || keepCutawayPart(p.id)),
    ...interior,
    ...coachGuests(interior),
  ];
}
function keepCutawayPart(id: string) {
  if (
    [
      'coach:roof',
      'coach:clerestory',
      'coach:clerestory-roof',
      'coach:brake-cab-roof',
    ].includes(id)
  )
    return false;
  return ![
    'coach:compartment:1:',
    'coach:door:1:',
    'coach:sill:1',
    'coach:rear-panel:1',
    'coach:end-panel:1',
  ].some((prefix) => id.startsWith(prefix));
}
function coachGuests(interior: PlacedPart[]) {
  const guests: [StationPerson, number, number, number, StationPalette][] = [
    ['lady', 0, -1, -1, 'burgundy'],
    ['traveller', 0, 1, -1, 'slate'],
    ['child', 0, -1, 0, 'sand'],
    ['worker', 0, 1, 1, 'olive'],
    ['countrywoman', 3, -1, -1, 'sand'],
    ['traveller', 3, 1, 0, 'original'],
  ];
  return guests.flatMap(([kind, compartment, side, row, palette], i) => {
    const seat = assemblyAnchor(
      interior,
      'coach-interior',
      `seat:${compartment}:${side}:${row}`,
    )!;
    return placedSeatedPerson(
      kind,
      seat,
      side < 0 ? 0 : Math.PI,
      palette,
      COACH_SEAT_HEIGHT,
    ).map((p) => ({ ...p, id: `coach-guest:${i}:${p.id}` }));
  });
}
