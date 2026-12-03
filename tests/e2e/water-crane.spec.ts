import { test, expect } from '@playwright/test';
import { loadScenario, selectVehicle, T3 } from './helpers';

test('review shows six labeled views and a controllable assembly', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/water-crane-review.html');
  await expect(page.locator('html')).toHaveAttribute(
    'data-review-ready',
    'true',
  );
  await expect(page.locator('canvas')).toHaveCount(6);
  await expect(page.locator('.code')).toHaveText([
    'A01',
    'A02',
    'A03',
    'A04',
    'B01',
    'B02',
  ]);
  await page.locator('#time').fill('20');
  await expect(page.locator('output')).toHaveText('20,0 s');
  await page.getByRole('button', { name: 'Abspielen', exact: true }).click();
  await expect(page.locator('output')).not.toHaveText('20,0 s');
  await page.getByRole('button', { name: 'Pausieren', exact: true }).click();
  const elapsed = await page.locator('output').textContent();
  await page.waitForTimeout(150);
  await expect(page.locator('output')).toHaveText(elapsed!);
  expect(errors).toEqual([]);
});

test('only the Bw crane follows an authorized water service and freezes with pause', async ({
  page,
}) => {
  await loadScenario(page, 't3AtBwWaterCrane');
  await selectVehicle(page, T3);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-water-cranes', 'depot:rest');
  await page
    .getByText('Lokdienst · Reparatur und Versorgung', { exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Wasser fassen · 45 s', exact: true })
    .click();
  await expect(map).toHaveAttribute(
    'data-water-cranes',
    /^depot:(swing|fill)$/,
  );
  await page
    .getByRole('button', { name: 'Simulation pausieren', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
  const phase = await map.getAttribute('data-water-cranes');
  const water = page.getByRole('meter', { name: 'Wasservorrat', exact: true });
  const initial = Number(await water.getAttribute('value'));
  await page.waitForTimeout(200);
  await expect(map).toHaveAttribute('data-water-cranes', phase!);
  await expect(water).toHaveAttribute('value', String(initial));
  await page
    .getByRole('button', { name: 'Simulation fortsetzen', exact: true })
    .click();
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await expect(map).toHaveAttribute('data-water-cranes', 'depot:fill');
  await expect
    .poll(async () => Number(await water.getAttribute('value')))
    .toBeGreaterThan(initial);

  await expect(map).toHaveAttribute('data-water-cranes', 'depot:rest');
  await expect(water).toHaveAttribute(
    'value',
    (await water.getAttribute('max')) ?? '',
  );
});

test('clicking the crane in front of the shed drives the selected T3 to its filling anchor', async ({
  page,
}) => {
  await loadScenario(page, 't3BeforeBwWaterCrane');
  await selectVehicle(page, T3);
  await page
    .getByText('Lokdienst · Reparatur und Versorgung', { exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Lokstation zeigen', exact: true })
    .click();
  const map = page.getByTestId('world-map');
  const box = (await map.boundingBox())!;
  const scale = Number(await map.getAttribute('data-camera-scale'));
  const tx = Number(await map.getAttribute('data-camera-x')),
    ty = Number(await map.getAttribute('data-camera-y'));
  await expect(
    page.getByRole('button', { name: 'Wasser fassen · 45 s', exact: true }),
  ).toBeDisabled();
  await page.mouse.click(box.x + tx - 248 * scale, box.y + ty + 473.8 * scale);
  await expect(page.locator('.order-status')).toContainText('Beschleunigt');
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Wasser fassen · 45 s', exact: true }),
  ).toBeEnabled();
  await page.getByRole('button', { name: '1×', exact: true }).click();
  await page
    .getByRole('button', { name: 'Wasser fassen · 45 s', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-water-cranes', 'depot:fill');
  await expect(
    page.getByRole('button', { name: 'Richtung wechseln', exact: true }),
  ).toBeDisabled();
});

test('selected locomotive target remains highlighted above vehicles and can be toggled while paused', async ({
  page,
}) => {
  await loadScenario(page, 't3BeforeBwWaterCrane');
  await selectVehicle(page, T3);
  await page
    .getByText('Lokdienst · Reparatur und Versorgung', { exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Lokstation zeigen', exact: true })
    .click();
  const map = page.getByTestId('world-map'),
    box = (await map.boundingBox())!;
  const scale = Number(await map.getAttribute('data-camera-scale')),
    tx = Number(await map.getAttribute('data-camera-x')),
    ty = Number(await map.getAttribute('data-camera-y'));
  await page.mouse.click(box.x + tx - 248 * scale, box.y + ty + 473.8 * scale);
  await page
    .getByRole('button', { name: 'Simulation pausieren', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-journey-target-highlighted', 'true');
  const target = await map.getAttribute('data-journey-target');
  await page.getByRole('button', { name: 'Optionen', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Optionen', exact: true })
    .getByRole('tab', { name: 'Ansicht', exact: true })
    .click();
  await page
    .getByRole('switch', { name: 'Fahrtziel der Lok anzeigen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-journey-target-highlighted', 'false');
  await expect(map).toHaveAttribute('data-journey-target', target!);
  await page
    .getByRole('switch', { name: 'Fahrtziel der Lok anzeigen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-journey-target-highlighted', 'true');
});
