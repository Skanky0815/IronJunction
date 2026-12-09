import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { level as g81Straight } from '../../src/test-levels/levels/e2e-g81-gerade';
import { level as g81Curve } from '../../src/test-levels/levels/e2e-g81-kurve';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import type { GameState } from '../../src/shared/types';

async function selectEngineAndTender(page: Page, state: GameState) {
  const portrait = page.getByRole('img', {
    name: 'Seitenansicht: Preußische G 8.1 mit Tender',
    exact: true,
  });
  const poses = vehiclePartPoses(state, 'g8-01');
  for (const pose of poses) {
    await point(page, pose.x, pose.y - 0.7);
    await expect(portrait.locator('canvas')).toBeVisible();
  }
  await page
    .getByRole('button', { name: 'Ansicht nach rechts drehen', exact: true })
    .click();
  const tender = poses.find((p) => p.partId === 'tender')!;
  await point(page, tender.x, tender.y - 0.7);
  await expect(portrait).toBeVisible();
}

test('G8.1 engine and tender remain selectable with camera rotation on straight track', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, 'e2e-g81-gerade');
  await selectEngineAndTender(page, g81Straight.build());
  expect(errors).toEqual([]);
});

test('G8.1 engine and tender remain selectable with camera rotation in a curve', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, 'e2e-g81-kurve');
  await expect(page.getByLabel('Betriebsstelle Testebene')).toContainText(
    'G 8.1 im Gleisbogen',
  );
  await selectEngineAndTender(page, g81Curve.build());
  expect(errors).toEqual([]);
});
