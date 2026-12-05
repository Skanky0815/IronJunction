import { expect, it } from 'vitest';
import { placedSeatedPerson } from '../../src/rendering/station-seated-model';
import { assemblyAnchor, point } from '../../src/rendering/modular/assembly';
import {
  benchPart,
  BENCH_SEAT_HEIGHT,
} from '../../src/rendering/platform-furniture';
import {
  placedCoachSeats,
  COACH_SEAT_HEIGHT,
} from '../../src/rendering/compartment-coach-seats';
import { COACH } from '../../src/rendering/compartment-coach-spec';

it('verankert Erwachsene an der Sitzfläche und lässt ihre Füße auf dem Boden', () => {
  const seat = point(7, 3, BENCH_SEAT_HEIGHT + 0.38);
  for (const angle of [0, Math.PI / 3, Math.PI]) {
    const parts = placedSeatedPerson('traveller', seat, angle);
    expect(assemblyAnchor(parts, 'seated:traveller', 'seat')).toEqual(seat);
    for (const name of ['leftFoot', 'rightFoot'])
      expect(assemblyAnchor(parts, 'seated:traveller', name)!.z).toBeCloseTo(
        0.38,
      );
  }
});
it('lässt die Füße des Kindes oberhalb des Bodens hängen', () => {
  const parts = placedSeatedPerson('child', point(0, 0, BENCH_SEAT_HEIGHT));
  expect(assemblyAnchor(parts, 'seated:child', 'leftFoot')!.z).toBeGreaterThan(
    0.1,
  );
});
it('benutzt für die Bankanker die wirkliche Oberkante der Sitzlatten', () => {
  const bench = benchPart();
  const boards = bench.shapes.filter(
    (s) => s.kind === 'box' && s.material === 'platformWood' && s.size.z < 0.05,
  );
  expect(boards).toHaveLength(4);
  for (const board of boards) {
    if (board.kind !== 'box') throw Error('Sitzlatte fehlt');
    expect(board.from.z + board.size.z).toBeCloseTo(bench.anchors!['seat:0'].z);
  }
});
it('passt Sitzanker der Wagenlänge an und hält ihre Höhe fest', () => {
  const a = placedCoachSeats(12),
    b = placedCoachSeats(11.6);
  const name = 'seat:0:-1:-1';
  const first = assemblyAnchor(a, 'coach-interior', name)!,
    second = assemblyAnchor(b, 'coach-interior', name)!;
  expect(second.x).toBeCloseTo((first.x * 11.6) / 12);
  expect(second.y).toBe(first.y);
  expect(second.z).toBe(COACH.floor + COACH_SEAT_HEIGHT);
});
