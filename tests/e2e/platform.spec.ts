import { test, expect } from '@playwright/test';
import { openTestLevel } from './helpers';

test('platform modules share the catalogue, retain orientation and switch lamp light without changing game storage', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/asset-lab.html?setup=platform');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(html).toHaveAttribute('data-asset-count', '12');
  await expect(html).toHaveAttribute('data-platform-material-count', '20');
  const stored = () =>
    page.evaluate(() =>
      JSON.stringify(
        Object.entries(localStorage)
          .filter(([k]) => !k.startsWith('ironjunction.assetLab.'))
          .sort(),
      ),
    );
  const before = await stored();
  const selected = page.getByLabel('Platziertes Objekt auswählen', {
    exact: true,
  });
  for (const id of ['P01', 'P03', 'P04', 'P06', 'P10', 'T01']) {
    await selected.selectOption(id);
    await expect(html).toHaveAttribute('data-selected', id);
  }
  await selected.selectOption('P08');
  await expect(page.locator('#preview-state')).toHaveValue('off');
  await page.locator('#preview-state').selectOption('on');
  await expect(page.locator('#phase')).toHaveText('An · warmes Licht');
  await expect(html).toHaveAttribute('data-scenery', /platform:lamp:on/);
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await expect(page.locator('#angle')).toHaveValue('180');
  await page
    .getByLabel('Objekt suchen', { exact: true })
    .fill('Bahnsteig · Holzbank · 2 m');
  await page
    .getByRole('button', { name: 'Objekt platzieren', exact: true })
    .click();
  await expect(html).toHaveAttribute('data-asset-count', '13');
  await selected.selectOption('P08');
  await expect(page.locator('#preview-state')).toHaveValue('on');
  await page.reload();
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await selected.selectOption('P08');
  await expect(page.locator('#angle')).toHaveValue('180');
  expect(await stored()).toBe(before);
  expect(errors).toEqual([]);
});

test('the station draws the assembled platform from the same object definitions', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-bahnhof');
  await expect(page.locator('[data-platform-objects]')).toHaveAttribute(
    'data-platform-objects',
    '19',
  );
  await expect(page.locator('[data-platform-crossings]')).toHaveAttribute(
    'data-platform-crossings',
    '1',
  );
});

test('platform buildings keep their procedural fallback when material images are missing', async ({
  page,
}) => {
  await page.route(
    /\/(?:teak|timber|brick|iron|coal|stone|paving|wood|plaster|roof|gravel|ballast-rust|bulk-[a-z]+)@0\.(?:125|25)x(?:-[\w-]+)?\.webp(?:\?|$)|\/(?:terrain\/)?track(?:-[\w-]+)?\.webp(?:\?|$)/,
    (route) => route.abort(),
  );
  await page.goto('/asset-lab.html?setup=platform');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(html).toHaveAttribute('data-coal-material-count', '0');
  await expect(html).toHaveAttribute('data-platform-material-count', '0');
  await expect(html).toHaveAttribute('data-scenery', /scenery:platform:hut/);
  await page
    .getByLabel('Platziertes Objekt auswählen', { exact: true })
    .selectOption('P10');
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await expect(page.locator('#angle')).toHaveValue('180');
  await expect(page.locator('canvas')).toBeVisible();
});

test('station variants and modules use the common catalogue', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=platform');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  for (const label of ['Klein', 'Groß', 'Modul · Seitenflügel']) {
    await page.locator('#asset-search').fill(`Empfangsgebäude · ${label}`);
    await page.locator('#place-search').click();
  }
  await expect(html).toHaveAttribute('data-asset-count', '15');
  await page.locator('#turn').click();
  await expect(page.locator('#angle')).toHaveValue('180');
  await expect(html).toHaveAttribute('data-scenery', /scenery:station:wing/);
});

test('wooden porch is optional in the shared station preview', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=platform');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await page.locator('#asset-search').fill('Empfangsgebäude · Mittel');
  await page.locator('#place-search').click();
  await expect(page.locator('#preview-state')).toHaveValue('off');
  await page.locator('#preview-state').selectOption('on');
  await expect(page.locator('html')).toHaveAttribute(
    'data-scenery',
    /scenery:station:medium:porch/,
  );
  await page.locator('#turn').click();
  await expect(page.locator('#angle')).toHaveValue('180');
  await page.locator('#preview-state').selectOption('off');
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-scenery',
    /scenery:station:medium:porch/,
  );
});

test('postal staff work at the stopped train and respect reduced motion', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-betrieb-bahnpost');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-platform-crew', /^[1-9]/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(map).toHaveAttribute('data-platform-crew', '0');
});
