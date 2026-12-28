import { expect, test, type Page } from '@playwright/test';
import { ready } from './helpers';

const panel = (page: Page) =>
  page.getByRole('complementary', { name: 'Gemeinsame Partie' });

test('zwei Browser teilen Partie, Uhr und Pause und finden nach dem Neuladen zurück', async ({
  browser,
}) => {
  test.setTimeout(120000);
  const contexts = await Promise.all([0, 1].map(() => browser.newContext()));
  const [east, west] = await Promise.all(contexts.map((c) => c.newPage()));
  await east.goto('/spiel.html?partie=neu&station=falkenried&kulisse=aus');
  await expect(panel(east)).toContainText('Wartet auf den Mitspieler');
  const code = new URL(east.url()).searchParams.get('partie')!;
  expect(code).toMatch(/^[A-Z2-9]{6}$/);

  await west.goto('/spiel.html?menue=haupt&kulisse=aus');
  await west.getByRole('button', { name: 'Gemeinsam spielen' }).click();
  await west.getByLabel('Einladungscode').fill(code);
  await west.getByRole('button', { name: 'Beitreten' }).click();
  await expect(panel(west)).toContainText('Verbunden mit Falkenried');
  await expect(panel(east)).toContainText('Verbunden mit Westhafen');

  await west.getByRole('button', { name: 'Simulation pausieren' }).click();
  await expect(panel(east)).toContainText('Pause');
  await east.getByRole('button', { name: 'Fortsetzen vorschlagen' }).click();
  await west.getByRole('button', { name: 'Fortsetzen zustimmen' }).click();
  await expect(panel(east)).toContainText('Verbunden mit Westhafen');

  await west.goto('about:blank');
  await expect(panel(east)).toContainText('nicht verbunden');
  await west.goBack();
  await ready(west);
  await expect(panel(west)).toContainText('Verbunden mit Falkenried');
  expect(new URL(west.url()).searchParams.get('station')).toBe('westhafen');
  await Promise.all(contexts.map((c) => c.close()));
});
