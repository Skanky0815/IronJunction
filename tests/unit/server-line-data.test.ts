import { expect, it } from 'vitest';
import { linkedPairs } from '../../src/levels/network/linked-pair';
import { FIXED_DT } from '../../src/simulation/engine';
import { LINE_VMAX_KMH } from '../../src/simulation/line-speed';
import { KMH } from '../../src/simulation/motion-constants';

it('gibt dem Laravel-Server dieselben Bahnhofspaare und Grenzwerte', async () => {
  const data = {
    fixedStep: FIXED_DT,
    maxSpeed: LINE_VMAX_KMH * KMH,
    pairs: linkedPairs().map((pair) => pair.map(({ id }) => id)),
  };
  await expect(JSON.stringify(data, null, 2) + '\n').toMatchFileSnapshot(
    '../../server/resources/line-data.json',
  );
});
