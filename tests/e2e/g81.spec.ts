import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { loadScenario, openTestLevel, point } from './helpers';
import { g81GameSetup } from '../../src/review/g81-game-setup';
import { level as g81Curve } from '../../src/test-levels/levels/g81-kurve';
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
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await loadScenario(page, 'g81OnTrack');
  await page.getByRole('button', { name: 'Verkleinern', exact: true }).click();
  await selectEngineAndTender(page, g81GameSetup());
  expect(errors).toEqual([]);
});

test('G8.1 engine and tender remain selectable with camera rotation in a curve', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, 'g81-kurve');
  await expect(page.getByLabel('Betriebsstelle Testebene')).toContainText(
    'G 8.1 im Gleisbogen',
  );
  await selectEngineAndTender(page, g81Curve.build());
  expect(errors).toEqual([]);
});
