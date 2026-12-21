import { expect, it } from 'vitest';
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
