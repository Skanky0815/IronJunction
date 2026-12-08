import { expect, test } from '@playwright/test';
import { createWorld } from '../../src/simulation/world';
import { zoneMarkerPlacements } from '../../src/rendering/zone-markers';
import { ready } from './helpers';

test('every loading zone gets its stones or ramp marks on the map', async ({
  page,
}) => {
  await page.goto('/spiel.html?kulisse=aus');
  await ready(page);
  const expected = zoneMarkerPlacements(createWorld().network).length;
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-zone-marker-count',
    String(expected),
  );
});
