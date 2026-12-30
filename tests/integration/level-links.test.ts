import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { checkStationLinks } from '../../src/simulation/district-gate';
import { lineLength } from '../../src/simulation/line-run';
import { sectionCount, virtualLength } from '../../src/simulation/virtual-line';
import { neighbourOf } from '../../src/simulation/neighbours';
import { shuntRoute } from '../../src/simulation/neighbour-yard-routes';

const cases = [
  [
    'falkenried',
    [
      ['west', 'Westhafen', 5000, 2, 3, 480],
      ['east', 'Lindenau', 9000, 3, 3, 600],
    ],
  ],
  ['kleinwalde', [['kw-lindenau', 'Lindenau', 9000, 3, 3, 600]]],
  [
    'westhafen',
    [
      ['west-in', 'Großstadt', 5000, 1, 6, 600],
      ['west-out', 'Großstadt', 5000, 1, 6, 600],
      ['east-in', 'Rosenburg', 5000, 2, 6, 480],
      ['east-out', 'Rosenburg', 5000, 2, 6, 480],
      ['branch', 'Falkenried', 5000, 2, 3, 480],
    ],
  ],
] as const;
for (const [id, expected] of cases)
  it('bindet nur die virtuellen Anschlüsse von ' + id + ' an', () => {
    const s = startStation(id);
    expect(s.network.stations).toHaveLength(1);
    expect(s.network.portals.map((p) => p.id)).toEqual(
      expected.map((row) => row[0]),
    );
    for (const [portal, name, meters, count, tracks, dwell] of expected) {
      expect(lineLength(s.network, portal)).toBe(meters);
      expect(virtualLength(s, portal)).toBe(meters);
      expect(sectionCount(s, portal)).toBe(count);
      expect(neighbourOf(s.network, portal)).toMatchObject({
        name,
        tracks,
        dwell,
      });
    }
    const p = s.network.portals[0];
    p.link = { kind: 'virtual', neighbourId: 'falkenried' };
    expect(() => checkStationLinks(s.network)).toThrow(/Streckenanschluss/);
    expect(lineLength(s.network, p.id)).toBe(0);
  });
it('trennt verschiedene Strecken zum selben Ziel', () => {
  const branch = levelData('kleinwalde').links.connections[0],
    segment = branch.segment;
  const a = startStation('kleinwalde'),
    b = startStation('falkenried');
  try {
    branch.segment = { meters: 4200, sections: 2 };
    expect(virtualLength(a, branch.line.id)).toBe(4200);
    expect(sectionCount(a, branch.line.id)).toBe(2);
    expect(virtualLength(b, 'east')).toBe(9000);
    expect(sectionCount(b, 'east')).toBe(3);
    branch.segment = { meters: 4200, sections: 0 };
    expect(() => checkStationLinks(a.network)).toThrow(/Streckenanschluss/);
  } finally {
    branch.segment = segment;
  }
});
it('liest Rangierwege der Gegenstelle in beiden Richtungen', () => {
  expect(shuntRoute('westhafen', 'K1', 'F1')).toEqual(['SpKai', 'Z1']);
  expect(shuntRoute('westhafen', 'F1', 'K1')).toEqual(['SpKai', 'Z1']);
  expect(shuntRoute('lindenau', 'L1', 'L4')).toEqual(['Westkopf']);
  expect(shuntRoute('lindenau', 'F1', 'K1')).toBeNull();
});
