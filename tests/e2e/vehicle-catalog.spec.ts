import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mapXY, openTestLevel, point, steadyCamera } from './helpers';
import { project, setViewAngle } from '../../src/rendering/modular/assembly';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';
import { VEHICLE_CATALOG } from '../../src/rendering/vehicle-catalog';
import { LAB_CATALOGUE } from '../../src/review/asset-lab-catalogue';
import { levels as wagonLevels } from '../../src/test-levels/levels/wagen';
import { levels as a8Levels } from '../../src/test-levels/levels/e2e-v';
import { level as bayExpress } from '../../src/test-levels/levels/e2e-bay-schnellzug';
import { levels as beerLevels } from '../../src/test-levels/levels/e2e-bierwagen';
import { levels as nmLevels } from '../../src/test-levels/levels/e2e-nm';
import { levels as fishLevels } from '../../src/test-levels/levels/e2e-fischwagen';
import { levels as g10lLevels } from '../../src/test-levels/levels/e2e-g10l';
import { level as g81Straight } from '../../src/test-levels/levels/e2e-g81-gerade';
import { level as g81Curve } from '../../src/test-levels/levels/e2e-g81-kurve';
import { levels as otLevels } from '../../src/test-levels/levels/e2e-ot';
import { level as coachStraight } from '../../src/test-levels/levels/e2e-personenzug-gerade';
import { level as coachCurve } from '../../src/test-levels/levels/e2e-personenzug-bogen';
import { level as pw4Curve } from '../../src/test-levels/levels/e2e-pw4-kurve';
import { levels as postLevels } from '../../src/test-levels/levels/e2e-post';
import { level as postPlatform } from '../../src/test-levels/levels/e2e-post-bahnsteig';
import { level as ptl } from '../../src/test-levels/levels/e2e-ptl';
import { levels as s1Levels } from '../../src/test-levels/levels/e2e-s1';
import { level as s36 } from '../../src/test-levels/levels/e2e-s36-schnellzug';
import { level as t161 } from '../../src/test-levels/levels/e2e-t161-kurve';
import { level as t18 } from '../../src/test-levels/levels/e2e-t18-kurve';
import { levels as workLevels } from '../../src/test-levels/levels/e2e-x';
import { level as ccShunter } from '../../src/test-levels/levels/e2e-rangierer-abteilwagen';
import { level as tenderShunter } from '../../src/test-levels/levels/e2e-rangierer-schlepptender';
import { level as couplings } from '../../src/test-levels/levels/e2e-kupplungen';
import type { TestLevel } from '../../src/test-levels/kit';
import type { GameState } from '../../src/shared/types';

const known: TestLevel[] = [
  ...wagonLevels(),
  ...a8Levels(),
  bayExpress,
  ...beerLevels(),
  ...nmLevels(),
  ...fishLevels(),
  ...g10lLevels(),
  g81Straight,
  g81Curve,
  ...otLevels(),
  coachStraight,
  coachCurve,
  pw4Curve,
  ...postLevels(),
  postPlatform,
  ptl,
  ...s1Levels(),
  s36,
  t161,
  t18,
  ...workLevels(),
  ccShunter,
  tenderShunter,
  couplings,
];

const MAP_LEVELS = [
  'e2e-v',
  'e2e-bay-schnellzug',
  'e2e-bierwagen',
  'e2e-esslingen',
  'e2e-nm',
  'e2e-fischwagen',
  'e2e-g10l',
  'e2e-g10l-rueckwaerts',
  'e2e-g10l-kurve',
  'e2e-g10l-kurve-rueckwaerts',
  'e2e-g81-gerade',
  'e2e-g81-kurve',
  'e2e-ot',
  'e2e-personenzug-gerade',
  'e2e-personenzug-bogen',
  'e2e-pw4-kurve',
  'e2e-post',
  'e2e-post-bahnsteig',
  'e2e-ptl',
  'e2e-s1',
  'e2e-s1-rueckwaerts',
  'e2e-s1-kurve',
  'e2e-s1-kurve-rueckwaerts',
  'e2e-s36-schnellzug',
  'e2e-t161-kurve',
  'e2e-t18-kurve',
  'e2e-x',
  'e2e-rangierer-abteilwagen',
  'e2e-rangierer-schlepptender',
  'e2e-kupplungen',
  'e2e-wagen-a6-a7',
  'e2e-wagen-d-zug',
  'e2e-wagen-flachwagen',
  'e2e-wagen-g',
  'e2e-wagen-gml',
  'e2e-wagen-hrmz',
  'e2e-wagen-iic13',
  'e2e-wagen-kessel',
  'e2e-wagen-omk',
  'e2e-wagen-ommk',
  'e2e-wagen-pfw',
  'e2e-wagen-pwpost',
  'e2e-wagen-smlru',
  'e2e-wagen-ssml',
];

const ONLY_KINDS: Record<string, string[]> = {
  'e2e-kupplungen': ['pw'],
  'e2e-rangierer-schlepptender': ['g3', 's9', 'p8'],
  'e2e-rangierer-abteilwagen': ['cc'],
  'e2e-s36-schnellzug': ['s36'],
  'e2e-pw4-kurve': ['pw4'],
  'e2e-post-bahnsteig': ['post'],
  'e2e-personenzug-gerade': ['pw3'],
  'e2e-g10l': ['g10l'],
  'e2e-g10l-rueckwaerts': ['g10l'],
  'e2e-g10l-kurve': ['g10l'],
  'e2e-g10l-kurve-rueckwaerts': ['g10l'],
  'e2e-s1': ['s1'],
  'e2e-s1-rueckwaerts': ['s1'],
  'e2e-s1-kurve': ['s1'],
  'e2e-s1-kurve-rueckwaerts': ['s1'],
};
const T3_LEVEL = 'e2e-v';
const LAB_ONLY_KINDS = ['r33', 'dxi', 'local', 'gwl', 'pwpostl'];
const BODY_LIFT = 1.2;

function buildLevel(id: string) {
  const level = known.find((l) => l.id === id);
  if (!level) throw Error('Unbekannte Testebene ' + id);
  return level.build();
}

function targets(id: string, s: GameState) {
  const wagonLevel = id.startsWith('e2e-wagen-');
  const seen = new Set<string>();
  return renderVehiclePoses(s).filter((p) => {
    const v = s.vehicles[p.id];
    if (p.offstage || (wagonLevel && !/^bogen-\d/.test(p.id))) return false;
    const only = ONLY_KINDS[id];
    const kind = vehicleKind(v) ?? '';
    if (only && !only.includes(kind)) return false;
    if (kind === 't3' && id !== T3_LEVEL) return false;
    const key = [v.model, !!v.brakeCab].join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function hitPoints(s: GameState, pose: ReturnType<typeof targets>[number]) {
  const parts = vehiclePartPoses(s, pose.id).filter((p) => p.partId !== 'body');
  const z = pose.trackHeight + BODY_LIFT;
  return (parts.length ? parts : [pose]).map((p) => ({ x: p.x, y: p.y, z }));
}

async function turnAround(page: Page) {
  const map = page.getByTestId('world-map');
  const turn = async () => Number(await map.getAttribute('data-camera-turn'));
  const before = await turn();
  const button = page.getByRole('button', {
    name: 'Ansicht nach rechts drehen',
    exact: true,
  });
  for (let i = 0; i < 4; i++) {
    const last = await turn();
    await button.click();
    await expect.poll(turn).not.toBe(last);
    await expect(map).toHaveAttribute('data-camera-turning', 'false');
  }
  const delta = Math.abs((await turn()) - before) % (2 * Math.PI);
  expect(Math.abs(delta - Math.PI)).toBeLessThan(0.5);
}

async function projectFor(page: Page, at: { x: number; y: number; z: number }) {
  const map = page.getByTestId('world-map');
  const [turn, tilt] = await Promise.all(
    ['turn', 'tilt'].map(async (n) =>
      Number(await map.getAttribute(`data-camera-${n}`)),
    ),
  );
  setViewAngle(turn, tilt);
  return project(at);
}

async function selectAt(page: Page, at: { x: number; y: number; z: number }) {
  const { x, y } = await projectFor(page, at);
  const box = (await page.getByTestId('world-map').boundingBox())!;
  const [sx, sy] = await mapXY(page, x, y);
  const margin = Math.min(box.width, box.height) / 5;
  const inside =
    sx > box.x + margin &&
    sx < box.x + box.width - margin &&
    sy > box.y + margin &&
    sy < box.y + box.height - margin;
  if (!inside) return point(page, x, y);
  await page.mouse.click(sx, sy);
}

async function selectEach(page: Page, id: string, s: GameState) {
  for (const pose of targets(id, s))
    for (const at of hitPoints(s, pose)) {
      await selectAt(page, at);
      const title = page.locator('.inspector .vehicle-title');
      await expect(title).toContainText(s.vehicles[pose.id].number);
      await expect(page.locator('.inspector .vehicle-preview')).toBeVisible();
      await page
        .getByRole('button', { name: 'Inspektor schließen', exact: true })
        .click();
      await expect(title).toHaveCount(0);
    }
}

async function checkLevel(page: Page, id: string) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = buildLevel(id);
  await openTestLevel(page, id, false);
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-vehicle-model-count',
    String(renderVehiclePoses(s).filter((p) => !p.offstage).length),
  );
  await steadyCamera(page);
  await selectEach(page, id, s);
  if (!ONE_SIDE.includes(id)) {
    await turnAround(page);
    await steadyCamera(page);
    await selectEach(page, id, s);
  }
  expect(errors, id).toEqual([]);
}

const ONE_SIDE = [
  'e2e-g10l-rueckwaerts',
  'e2e-g10l-kurve',
  'e2e-s1-rueckwaerts',
  'e2e-s1-kurve',
  'e2e-g81-gerade',
  'e2e-personenzug-gerade',
];

for (const id of MAP_LEVELS)
  test(`${id}: every vehicle variant is selectable on the map`, async ({
    page,
  }) => {
    await checkLevel(page, id);
  });

test('the map levels select every vehicle kind that is not lab-only', () => {
  const kinds = new Set(
    MAP_LEVELS.flatMap((id) => {
      const s = buildLevel(id);
      return targets(id, s).map((p) => vehicleKind(s.vehicles[p.id]));
    }),
  );
  const missing = Object.keys(VEHICLE_CATALOG).filter(
    (kind) => !kinds.has(kind as never) && !LAB_ONLY_KINDS.includes(kind),
  );
  expect(missing).toEqual([]);
});

function labRepresentatives() {
  const seen = new Set<string>();
  return Object.entries(LAB_CATALOGUE).filter(([, d]) => {
    if (d.category !== 'vehicle' || !d.vehicle) return false;
    const v = d.vehicle();
    const kind = d.object?.type ?? vehicleKind(v) ?? v.model;
    const key = `${kind}:${v.brakeCab ? 'cab' : 'plain'}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function previewAll(page: Page) {
  const state = page.locator('#preview-state');
  if (await state.isHidden()) return;
  const time = page.locator('#time');
  for (const value of await state
    .locator('option')
    .evaluateAll((o) => o.map((e) => (e as HTMLOptionElement).value))) {
    await state.selectOption(value);
    if (await time.isVisible())
      await time.fill(String(Number(await time.getAttribute('max')) / 2));
  }
}

const LAB_CHUNK = 12;
const representatives = labRepresentatives();
for (let start = 0; start < representatives.length; start += LAB_CHUNK) {
  const chunk = representatives.slice(start, start + LAB_CHUNK);
  test(`asset lab places and animates vehicles ${chunk[0][0]} … ${chunk.at(-1)![0]}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(`${e.message}`));
    await page.goto('/asset-lab.html');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-lab-ready', 'true');
    const count = Number(await html.getAttribute('data-asset-count'));
    for (const [key] of chunk) {
      await page.getByLabel('Objekt suchen', { exact: true }).fill(key);
      await page
        .getByRole('button', { name: 'Objekt platzieren', exact: true })
        .click();
      await expect(html, key).toHaveAttribute(
        'data-asset-count',
        String(count + 1),
      );
      await previewAll(page);
      expect(errors, key).toEqual([]);
      await page
        .getByRole('button', { name: 'Entfernen', exact: true })
        .click();
      await expect(html).toHaveAttribute('data-asset-count', String(count));
    }
  });
}

test('landing page draws a portrait for every goods wagon card without a worker', async ({
  page,
}) => {
  const workers: string[] = [];
  page.on('worker', (worker) => workers.push(worker.url()));
  await page.goto('/');
  await page.getByRole('button', { name: 'Güterwagen', exact: true }).click();
  const cards = page.locator('.landing-fleet-card');
  await expect(cards.first()).toBeVisible();
  for (const card of await cards.all()) {
    await card.scrollIntoViewIfNeeded();
    await expect(
      card.getByRole('img', { name: /Seitenansicht/ }).locator('canvas'),
    ).toBeVisible();
  }
  expect(workers).toEqual([]);
});
