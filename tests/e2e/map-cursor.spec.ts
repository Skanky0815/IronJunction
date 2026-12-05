import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready, mapXY } from './helpers';

async function hoverPoint(page: Page, x: number, y: number) {
  await page.mouse.move(...(await mapXY(page, x, y)));
}

test('interlocking cursor and click share the compact asset bounds', async ({
  page,
}) => {
  await page.goto('/?kulisse=aus&fahrplan=aus');
  await ready(page);
  const canvas = page.getByTestId('world-map').locator('canvas');
  await hoverPoint(page, 330, 360);
  await expect(canvas).toHaveCSS('cursor', 'pointer');
  await page.mouse.down();
  await page.mouse.up();
  await expect(
    page.getByRole('heading', { name: 'Falkenried West', exact: true }),
  ).toBeVisible();
  await hoverPoint(page, 349, 380);
  await expect(canvas).not.toHaveCSS('cursor', 'pointer');
  await page.mouse.down();
  await page.mouse.up();
  await expect(
    page.getByRole('heading', { name: 'Falkenried West', exact: true }),
  ).not.toBeVisible();
});

test('Shift exposes Bw and industry track labels with the common track name style', async ({
  page,
}) => {
  await page.goto('/?kulisse=aus&fahrplan=aus');
  await ready(page);
  await page.keyboard.down('Shift');
  await expect(page.locator('.track-nameplates')).toBeVisible();
  for (const [id, text] of [
    ['bwLead', 'Bw · Zufahrt'],
    ['shed', 'Bw · Lokschuppen / Versorgung'],
    ['coal', 'Bw · Kohle-Nachfüllgleis'],
    ['saw', 'Anschluss · Sägewerk'],
    ['mine', 'Anschluss · Schotterwerk'],
  ])
    await expect(
      page.locator(`.track-nameplates [data-track-id="${id}"]`),
    ).toHaveText(text);
  await page.keyboard.up('Shift');
  await expect(page.locator('.track-nameplates')).toBeHidden();
});
