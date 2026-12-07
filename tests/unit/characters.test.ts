import { expect, it } from 'vitest';
import {
  CHARACTERS,
  dispatcherOf,
  driverOf,
  siteCharacter,
} from '../../src/shared/characters';
import { createWorld } from '../../src/simulation/world';
import { driverCall } from '../../src/simulation/radio';

it('gives every locomotive a fixed driver and Falkenried its own one', () => {
  expect(driverOf('lok-01')).toBe('otto-krueger');
  expect(driverOf('g8-01')).not.toBe('otto-krueger');
  expect(driverOf('k-0815')).toBe(driverOf('k-0815'));
  const s = createWorld();
  const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  expect(driverCall(s, c)).toMatchObject({
    speaker: 'otto-krueger',
    from: expect.stringMatching(/^Otto Krüger · Lok /),
  });
});

it('lets the responsible person speak for each siding and neighbour', () => {
  expect(siteCharacter('saw')).toBe('willi-boettcher');
  expect(siteCharacter('mine')).toBe('emil-kroll');
  expect(siteCharacter('goodsShed')).toBe('paul-ebert');
  expect(siteCharacter('coal')).toBe('maenne-schulze');
  expect(dispatcherOf('lindenau')).toBe('friedrich-lehmann');
  expect(dispatcherOf('westhafen')).toBe('gustav-martens');
  expect(new Set(Object.values(CHARACTERS).map((c) => c.name)).size).toBe(
    Object.keys(CHARACTERS).length,
  );
});
