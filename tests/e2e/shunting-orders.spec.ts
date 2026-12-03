import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { point, ready, selectVehicle, T3 } from './helpers';

async function addStep(page: Page, kind: string, target: string | RegExp) {
  const panel = page.getByTestId('shunting-panel');
  await panel.getByLabel('Schrittart').selectOption({ label: kind });
  const select = panel.getByLabel('Ziel des Schritts');
  const options = await select.locator('option').allTextContents();
  const label = options.find((o) =>
    typeof target === 'string' ? o === target : target.test(o),
  )!;
  await select.selectOption({ label });
  await panel.getByRole('button', { name: 'Hinzufügen', exact: true }).click();
}

test('plan, reorder, start, pause and cancel a shunting chain for the T3', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await selectVehicle(page, T3);
  const panel = page.getByTestId('shunting-panel');
  await panel.getByText('Rangierauftrag', { exact: true }).click();
  await addStep(page, 'Fahren zu', 'Ladezone Schotterwerk');
  await addStep(page, 'Wagen ankuppeln', /Om 41201/);
  await addStep(page, 'Wagen abstellen', /Om 41201/);
  const steps = panel.getByRole('list', { name: 'Geplante Schritte' });
  await expect(steps.locator('li')).toHaveCount(3);
  await panel.getByRole('button', { name: /^Ankuppeln .* nach oben$/ }).click();
  await expect(steps.locator('li').first()).toContainText('Ankuppeln');
  await panel.getByRole('button', { name: 'Auftrag übernehmen' }).click();
  await expect(panel.locator('summary')).toHaveText('Rangierauftrag · bereit');
  const plan = panel.getByRole('list', {
    name: 'Schritte des Rangierauftrags',
  });
  await expect(plan.locator('li')).toHaveText([
    /Ankuppeln Om 41201/,
    'Fahren zu Ladezone Schotterwerk',
    /Abstellen Om 41201/,
  ]);
  await panel.getByRole('button', { name: 'Auftrag starten' }).click();
  await expect(panel.locator('summary')).toHaveText('Rangierauftrag · läuft');
  await expect(page.locator('.order-status')).toContainText(
    /Beschleunigt|Fahrt|Wartet/,
  );
  await panel.getByRole('button', { name: 'Anhalten', exact: true }).click();
  await expect(panel.locator('summary')).toHaveText(
    'Rangierauftrag · angehalten',
  );
  await panel.getByRole('button', { name: 'Abbrechen', exact: true }).click();
  await expect(panel.locator('summary')).toHaveText(
    'Rangierauftrag · abgebrochen',
  );
  await expect(
    panel.getByRole('button', { name: 'Neuer Auftrag' }),
  ).toBeVisible();
});

test('clicking a wagon and a track on the map adds coupling and drive steps', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await selectVehicle(page, T3);
  const panel = page.getByTestId('shunting-panel');
  await panel.getByText('Rangierauftrag', { exact: true }).click();
  await panel.getByRole('button', { name: 'Auf der Karte wählen' }).click();
  await expect(page.locator('.map-instruction')).toContainText(
    'Rangierschritt wählen',
  );
  await point(page, 593.8, 342);
  await point(page, 560, 350);
  const steps = panel.getByRole('list', { name: 'Geplante Schritte' });
  await expect(steps.locator('li')).toHaveCount(2);
  await expect(steps.locator('li').first()).toContainText(
    'Ankuppeln Om 41201 – Om 41203',
  );
  await expect(steps.locator('li').nth(1)).toContainText('Fahren zu Gleis 1');
  await page.keyboard.press('Escape');
  await expect(page.locator('.map-instruction')).toContainText(
    'Karte erkunden',
  );
  await expect(
    panel.getByRole('button', { name: 'Auf der Karte wählen' }),
  ).toBeVisible();
});
