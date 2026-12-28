import { expect, test } from '@playwright/test';
import { ready } from './helpers';

test('Falkenried loads its full scenery without errors or legacy tree images', async ({
  page,
}) => {
  test.slow();
  const errors: string[] = [],
    legacy: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('request', (request) => {
    if (/\/forests\/|\/trees\/[^/]+-(top|oblique)@/.test(request.url()))
      legacy.push(request.url());
  });
  await page.goto('/spiel.html?fahrplan=aus');
  await ready(page);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-vegetation-model', 'spatial');
  await expect(map).toHaveAttribute('data-build-pending', 'false', {
    timeout: 100000,
  });
  await expect(map).toHaveAttribute('data-worker-house-buildings', /^[1-9]/);
  const profile = JSON.parse((await map.getAttribute('data-build-profile'))!);
  expect(profile.ready).toBeGreaterThanOrEqual(profile.total);
  expect(profile.complete).toBeGreaterThan(profile.ready);
  expect(profile.textureBake).toBeGreaterThan(0);
  expect(profile.workerHouses).toBeGreaterThan(0);
  await expect(map).toHaveAttribute('data-vegetation-instance-count', /^[1-9]/);
  expect(errors).toEqual([]);
  expect(legacy).toEqual([]);
});

test('lab exposes new species and shrubs and reuses their drawings when zooming', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=tree-study');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-lab-ready', 'true');
  const options = await page
    .locator('#asset-options option')
    .evaluateAll((nodes) =>
      nodes.map((node) => (node as HTMLOptionElement).value),
    );
  for (const label of [
    'Eiche',
    'Ahorn',
    'Buche',
    'Birke',
    'Fichte',
    'Haselstrauch',
    'Brombeergruppe',
    'Buchenjungwuchs',
  ])
    expect(options).toContain(`Natur · ${label}`);
  expect(options).not.toContain('Natur · Linde');
  expect(options.some((name) => name.includes('Draufsicht'))).toBe(false);
  await page
    .getByRole('slider', { name: 'Zoom', exact: true })
    .press('ArrowRight');
  await expect(root).toHaveAttribute('data-lab-nature-built', '0');
  expect(
    Number(await root.getAttribute('data-lab-nature-reused')),
  ).toBeGreaterThan(0);
});
