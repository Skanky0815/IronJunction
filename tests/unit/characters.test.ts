import { expect, it } from 'vitest';
import { CHARACTERS } from '../../src/shared/characters';
import {
  dispatcherOf,
  driverOf,
  siteCharacter,
} from '../../src/simulation/level-voices';
import { createWorld } from '../../src/simulation/world';
import { driverCall } from '../../src/simulation/radio';

it('gives every locomotive a fixed driver and Falkenried its own one', () => {
  const s = createWorld();
  expect(driverOf(s, 'lok-01')).toBe('otto-krueger');
  expect(driverOf(s, 'g8-01')).not.toBe('otto-krueger');
  expect(driverOf(s, 'k-0815')).toBe(driverOf(s, 'k-0815'));
  const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  expect(driverCall(s, c)).toMatchObject({
    speaker: 'otto-krueger',
    from: expect.stringMatching(/^Otto Krüger · Lok /),
  });
});

it('lets the responsible person speak for each siding and neighbour', () => {
  const s = createWorld();
  expect(siteCharacter(s, 'saw')).toBe('willi-boettcher');
  expect(siteCharacter(s, 'mine')).toBe('emil-kroll');
  expect(siteCharacter(s, 'goodsShed')).toBe('paul-ebert');
  expect(siteCharacter(s, 'freeRamp')).toBe('frieda-noack');
  expect(siteCharacter(s, 'coal')).toBe('maenne-schulze');
  expect(dispatcherOf(s, 'lindenau')).toBe('friedrich-lehmann');
  expect(dispatcherOf(s, 'westhafen')).toBe('gustav-martens');
  expect(new Set(Object.values(CHARACTERS).map((c) => c.name)).size).toBe(
    Object.keys(CHARACTERS).length,
  );
});
