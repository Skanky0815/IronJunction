import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { beerLevel } from '../../src/test-levels/levels/e2e-bierwagen';
import { vehiclePoses } from '../../src/simulation/track';

for (const setup of ['bierwagen', 'esslingen'])
  test(
    setup + ' zeigt Anker und bewegliche Teile im Testgleis',
    async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('/asset-lab.html?setup=' + setup);
      await expect(page.locator('html')).toHaveAttribute(
        'data-lab-ready',
        'true',
      );
      await page.locator('#anchors').check();
      for (const id of setup === 'esslingen'
        ? ['ES1', 'ES2']
        : ['BI1', 'BI2']) {
        await page.locator('#placed-assets').selectOption(id);
        for (const action of [
          'doorLeft',
          'doorRight',
          'doorClosed',
          ...(setup === 'esslingen' ? [] : ['hatchOpen', 'hatchClosed']),
          'rolling',
          'reverseRolling',
          ...(id !== 'BI1' ? ['opening', 'closing', 'on', 'off'] : []),
        ]) {
          await page.locator('#preview-state').selectOption(action);
          await page.locator('#time').fill('1');
          await expect(page.locator('#time')).toHaveValue('1');
        }
      }
      expect(errors).toEqual([]);
    },
  );
test('Bierwagen lassen sich an der Rampe und im Bogen auswählen', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-bierwagen', false);
  const s = beerLevel();
  for (const p of vehiclePoses(s).filter(
    (p) => s.vehicles[p.id].kind === 'wagon',
  )) {
    await point(page, p.x, p.y);
    await expect(
      page
        .getByRole('img', { name: 'Seitenansicht: Bayerischer Bierwagen' })
        .locator('canvas'),
    ).toBeVisible();
  }
});

for (const key of [
  'bierwagen-bier-kwRamp-lindenau',
  'bierwagen-haus-bier-westhafen-goodsShed',
  'esslingen-bier-kwRamp-lindenau',
  'esslingen-bier-westhafen-goodsShed',
]) {
  test(key + ' zeigt Kolonne und offene Ladetür', async ({ page }) => {
    await openTestLevel(page, 'ladepruefung:' + key + ':arbeit', false);
    const map = page.getByTestId('world-map');
    await expect(map).toHaveAttribute(
      'data-unload-workers',
      'ladepruefung-wagen',
    );
    await expect(map).toHaveAttribute(
      'data-open-cargo-doors',
      'ladepruefung-wagen:1',
    );
  });
}
