import { compartmentX } from '../shared/schwerin';
import { point, placeAssembly } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { COACH } from './compartment-coach-spec';
import { coachLengthLayout } from './compartment-coach-length';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { BENCH_SEAT_HEIGHT } from './platform-furniture';
export const COACH_SEAT_HEIGHT = BENCH_SEAT_HEIGHT;
export function placedCoachSeats(
  length = COACH.length,
  compartments: readonly number[] = [0, 3],
  count = 5,
) {
  const parts: Part[] = [
    {
      id: 'coach-interior',
      origin: point(),
      shapes: [],
      anchors: seatAnchors(compartments, count),
    },
    ...compartments.flatMap((compartment) =>
      [-1, 1].map((side) => seatBench(compartment, side, count)),
    ),
  ];
  return placeAssembly(
    { id: 'coach-interior', parts: coachLengthLayout(parts, length) },
    {},
  );
}
function seatAnchors(compartments: readonly number[], count: number) {
  return Object.fromEntries(
    compartments.flatMap((compartment) =>
      [-1, 1].flatMap((side) =>
        [-1, 0, 1].map((row) => [
          `seat:${compartment}:${side}:${row}`,
          point(
            benchX(compartment, side, count),
            row * 0.67,
            COACH.floor + COACH_SEAT_HEIGHT,
          ),
        ]),
      ),
    ),
  );
}
function benchX(compartment: number, side: number, count: number) {
  if (count === -1) return compartmentX(compartment) + 0.515 + side * 0.6;
  return -4.87 + (((compartment + 0.5) * 1.85 + side * 0.6) * 5) / count;
}
function seatBench(compartment: number, side: number, count: number): Part {
  const x = benchX(compartment, side, count);
  const half = wagonDepthY(1.25, WAGON_ART_DEPTH),
    top = COACH.floor + COACH_SEAT_HEIGHT;
  return {
    id: `coach-interior:bench:${compartment}:${side}`,
    parent: 'coach-interior',
    origin: point(),
    shapes: [
      ...seatSupports(x),
      ...seatBoards(x, half, top),
      ...seatBack(x, side, half, top),
    ],
  };
}

function seatSupports(x: number) {
  return [-0.8, 0.8].map((y) =>
    box(
      x - 0.16,
      y - 0.025,
      COACH.floor,
      0.32,
      0.05,
      COACH_SEAT_HEIGHT - 0.035,
      0x44483c,
    ),
  );
}
function seatBoards(x: number, half: number, top: number) {
  return Array.from({ length: 4 }, (_, i) =>
    box(
      x - 0.21 + i * 0.105,
      -half,
      top - 0.035,
      0.095,
      half * 2,
      0.035,
      0x8c7856,
      'platformWood',
    ),
  );
}
function seatBack(x: number, side: number, half: number, top: number) {
  return [0.11, 0.28, 0.45].map((z) =>
    box(
      x + side * 0.21 - 0.024,
      -half,
      top + z,
      0.048,
      half * 2,
      0.13,
      0x8c7856,
      'platformWood',
    ),
  );
}
