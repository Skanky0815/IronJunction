import { expect, test } from '@playwright/test';
import { ready } from './helpers';

test('spatial woodland replaces old artwork, keeps shared views while zooming and renders forest floor', async ({
  page,
}) => {
  const legacy: string[] = [];
  page.on('request', (request) => {
    if (/\/forests\/|\/trees\/[^/]+-(top|oblique)@/.test(request.url()))
      legacy.push(request.url());
  });
  await page.goto('/?fahrplan=aus');
  await ready(page);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-vegetation-model', 'spatial');
  await expect(map).toHaveAttribute('data-legacy-tree-sprite-count', '0');
  expect(
    Number(await map.getAttribute('data-tree-model-count')),
  ).toBeGreaterThan(50000);
  expect(
    Number(await map.getAttribute('data-woodland-floor-count')),
  ).toBeGreaterThan(500);
  const prototypes = await map.getAttribute('data-vegetation-prototype-count');
  expect(Number(prototypes)).toBeLessThanOrEqual(44);
  await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  await expect(map).toHaveAttribute(
    'data-vegetation-prototype-count',
    prototypes!,
  );
  expect(
    Number(await map.getAttribute('data-visible-vegetation-count')),
  ).toBeGreaterThan(0);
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
