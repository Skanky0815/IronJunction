import { expect, test } from '@playwright/test';
import { openOptions, openTestLevel } from './helpers';

for (const width of [319, 1440])
  test(`menu and options remain reachable at ${width}px and retain aid preferences after reload`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await openTestLevel(page, 'e2e-testgleis');
    const menuButton = page.getByRole('button', { name: 'Menü', exact: true });
    const bounds = await menuButton.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    const dialog = await openOptions(page, 'Karte & Hilfen');
    const box = await dialog.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    const names = dialog.getByRole('switch', {
      name: 'Gleisnamen anzeigen',
      exact: true,
    });
    await expect(names).toHaveAttribute('aria-checked', 'false');
    await names.click();
    await expect(names).toHaveAttribute('aria-checked', 'true');
    await page.reload();
    await openOptions(page, 'Karte & Hilfen');
    await expect(names).toHaveAttribute('aria-checked', 'true');
    await page
      .getByRole('button', { name: 'Optionen schließen', exact: true })
      .click();
    const menu = page.getByRole('dialog', { name: 'Pausenmenü', exact: true });
    await menu
      .getByRole('button', { name: 'Fahrzeugkatalog', exact: true })
      .click();
    await expect(menu).toBeHidden();
    await page
      .getByRole('button', { name: 'Fahrzeugkatalog schließen', exact: true })
      .click();
    await expect(menu).toBeVisible();
    await expect(
      menu.getByRole('button', { name: 'Fahrzeugkatalog', exact: true }),
    ).toBeFocused();
  });
