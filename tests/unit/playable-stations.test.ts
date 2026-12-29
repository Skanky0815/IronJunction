import { expect, it } from 'vitest';
import { stationKeys, stationLevels } from '../../src/levels/catalog';
import { linkedPairs } from '../../src/levels/network/linked-pair';
import { isPlayable, playableLevels } from '../../src/levels/playable';

const finished = ['falkenried', 'kleinwalde', 'westhafen'];

it('bietet Spielern nur fertige Stationen an', () => {
  expect(
    playableLevels(false)
      .map((l) => l.id)
      .sort(),
  ).toEqual(finished);
  expect(stationKeys.filter((id) => isPlayable(id, false)).sort()).toEqual(
    finished,
  );
});

it('bildet gemeinsame Partien nur zwischen fertigen Stationen', () => {
  const pairs = linkedPairs(playableLevels(false));
  expect(pairs.length).toBeGreaterThan(0);
  for (const side of pairs.flat()) expect(finished).toContain(side.id);
});

it('hält unfertige Stationen in der Entwicklung verfügbar', () => {
  expect(playableLevels(true)).toEqual(stationLevels);
});
