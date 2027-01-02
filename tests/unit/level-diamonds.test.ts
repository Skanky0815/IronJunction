import { expect, it, vi } from 'vitest';
import { Graphics } from '../../src/rendering/scene';
import {
  drawTrackOverlays,
  type FrameDraw,
} from '../../src/rendering/world-view-overlays';
import { markedServiceSpans } from '../../src/rendering/world-view-track-areas';
import { westhafen } from '../../src/simulation/westhafen';
import { tablePlan } from '../../src/simulation/level-depot';
import { crossingLockReason } from '../../src/simulation/signalling';
import { makeReservation } from '../../src/simulation/signalling-reservation';
import type { GameState, TrackCrossing } from '../../src/shared/types';
import { stationKeys } from '../../src/levels/catalog';
import { stationDefinition } from '../../src/simulation/district';
import { levelNetwork, straight } from '../../src/simulation/network-kit';
import { findCrossings } from '../../src/simulation/trackwork';
import { clearanceMarkers } from '../../src/rendering/clearance-marker-layout';
import { diamonds } from '../../src/rendering/tracks/slip/diamond-layout';
import {
  diamondRails,
  hideCrossingBadge,
  scissorsGap,
  scissorsSleepers,
} from '../../src/rendering/tracks/slip/scissors';
import { crossingPoint } from '../../src/rendering/track-projection';
import { pickSelection } from '../../src/rendering/world-view-pick';
import { level } from '../../src/test-levels/levels/westhafen-personenbahnhof';

it.each(stationKeys)(
  'ordnet in %s nur die angemeldeten Kreuzungen zu',
  (id) => {
    const definition = stationDefinition(id);
    const n = definition.network();
    expect(diamonds(n)).toHaveLength(definition.map.diamonds?.length ?? 0);
    for (const c of n.crossings.filter((c) => c.slip))
      expect(hideCrossingBadge(n, c)).toBe(false);
  },
);

it('behält an beiden Hosenträgern ein Grenzzeichen je Seite und die Auswahl im Gleis', () => {
  const s = level.build();
  const n = s.network;
  expect(s.levelId).toBe('westhafen');
  expect(s.turntable?.angle).toBe(0);
  const markers = clearanceMarkers(n);
  expect(diamonds(n)).toHaveLength(3);
  for (const { crossing, kind } of diamonds(n)) {
    if (kind === 'scissors')
      expect(
        markers.filter((m) => m.id.startsWith(crossing.id + ':')),
      ).toHaveLength(2);
    const p = crossingPoint(n, crossing);
    const selection = { kind: 'crossing', id: crossing.id };
    expect(pickSelection(s, p, 20)).toEqual(selection);
    expect(pickSelection(s, { ...p, y: p.y - 12 }, 20)).not.toEqual(selection);
  }
});

it('sperrt den belegten Hosenträger ohne gelben Kreis', () => {
  const s = westhafen();
  const { crossing } = diamonds(s.network).find((d) => d.kind === 'scissors')!;
  const { edgeId, distance } = crossing.members[0];
  const train = s.consists.find((c) => c.id === 'hafenlok')!;
  train.path = [{ edgeId, direction: 1 }];
  train.head = distance + s.vehicles[train.vehicleIds[0]].length / 2;
  expect(crossingLockReason(s, crossing.id)).toBeTruthy();
  expectNoRing(s, crossing);
});

it('hält die Kreuzung P2/P3 bei festgelegter Fahrstraße auch nach Auswahl frei von Kreisen', () => {
  const s = westhafen();
  const { crossing } = diamonds(s.network).find((d) => d.kind === 'diamond')!;
  const { edgeId, low, high } = crossing.members.find(
    (m) => m.edgeId === 'p2',
  )!;
  const train = s.consists.find((c) => c.id === 'hafenlok')!;
  train.path = [{ edgeId, direction: 1 }];
  train.head = low - 5;
  train.target = high;
  s.reservations.push(makeReservation(s, train));
  expect(crossingLockReason(s, crossing.id)).toContain('Fahrstraße');
  expectNoRing(s, crossing);
  expectNoRing(s, crossing, true);
});

function expectNoRing(s: GameState, crossing: TrackCrossing, selected = false) {
  const g = new Graphics();
  const circle = vi.spyOn(g, 'circle');
  const p = crossingPoint(s.network, crossing);
  drawTrackOverlays({
    g,
    s,
    props: selected ? { selection: { kind: 'crossing', id: crossing.id } } : {},
    element: { dataset: {} },
  } as unknown as FrameDraw);
  expect(circle.mock.calls.some(([x, y]) => x === p.x && y === p.y)).toBe(
    false,
  );
}

it('lässt Bühne und Standgleise frei und markiert normale Gleise weiterhin', () => {
  const s = level.build();
  const plan = tablePlan(s.network);
  const marked = markedServiceSpans(s.network).map((span) => span.edgeId);
  for (const bay of plan.bays) expect(marked).not.toContain(bay.track);
  const g = new Graphics();
  const selection = { kind: 'track', id: plan.edge };
  const frame = {
    g,
    s,
    props: { selection },
    scale: 14,
    element: { dataset: {} },
  } as unknown as FrameDraw;
  const stroke = vi.spyOn(g, 'stroke');
  drawTrackOverlays(frame);
  const highlight = expect.objectContaining({ color: 0xe6bc62 });
  expect(stroke).not.toHaveBeenCalledWith(highlight);
  selection.id = 'p3';
  drawTrackOverlays(frame);
  expect(stroke).toHaveBeenCalledWith(highlight);
});

function rotated() {
  const lines = [
    ['rot', -4, -36, 4, 36],
    ['blau', -4, 36, 4, -36],
    ['links', -2.6, -21, -2.6, 48],
    ['rechts', 2.6, 26, 2.6, -40],
  ] as const;
  const n = levelNetwork(
    {},
    lines.map(([id, x, y, u, v]) => ({
      id,
      name: id,
      from: id + 'A',
      to: id + 'B',
      segments: straight({ x, y }, { x: u, y: v }),
    })),
  );
  for (const edge of Object.values(n.edges)) edge.geometry.profile = [[0, 6]];
  n.crossings = findCrossings(n).filter((c) =>
    c.members.every((m) => ['rot', 'blau'].includes(m.edgeId)),
  );
  n.isolatedFacilities = {
    objects: [],
    diamonds: [
      {
        kind: 'scissors',
        tracks: ['blau', 'rot'],
        outer: ['links', 'rechts'],
        reach: 10,
      },
    ],
  };
  return n;
}

it('dreht Schienen und Doppelschwellen und schneidet beide Außengleise am Lotfuß', () => {
  const n = rotated();
  const [part] = diamondRails(n);
  expect(part.origin.z).toBe(6);
  expect(Math.abs(Math.sin(part.yaw!))).toBeCloseTo(1);
  expect(diamonds(n)[0].model.offset).toBeCloseTo(2.6);
  expect(scissorsGap(n, n.edges.links)[0].low).toBeCloseTo(11);
  expect(scissorsGap(n, n.edges.rechts)[0].low).toBeCloseTo(16);
  const sleepers = scissorsSleepers(n, []);
  expect(sleepers.filter((p) => Math.abs(p.origin.y) < 0.2)).toHaveLength(2);
  expect(
    sleepers.every((p) => p.origin.z === 6 && Math.abs(p.origin.x) < 0.001),
  ).toBe(true);
});

it('leitet aus bekannten Gleisnamen allein keine Bauart ab', () => {
  const n = structuredClone(stationDefinition('westhafen').network());
  n.stations = [];
  expect(diamonds(n)).toEqual([]);
  expect(n.crossings.every((c) => !hideCrossingBadge(n, c))).toBe(true);
});
