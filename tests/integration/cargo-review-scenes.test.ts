import { describe, expect, it, vi } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { orderPositioned } from '../../src/simulation/cargo';
import { coveredLoad } from '../../src/rendering/covered-cargo';
import { smlLoad } from '../../src/rendering/sml-vehicle';
import { cargoReviewCases } from '../../src/test-levels/cargo-review-cases';
import { buildTestLevel, isTestLevel } from '../../src/test-levels/levels';

vi.mock('../../src/simulation/world', async (importOriginal) => {
  const { cachedWorld } = await import('../helpers/cached-world');
  return cachedWorld(await importOriginal());
});

const cases = cargoReviewCases();
const samples = [
  'gml-stückgut-lindenau-goodsShed',
  'g-haus-kartoffeln-kwRamp-lindenau',
  'gmlcab-getreidesäcke-kwRamp-lindenau',
  'iic13-expressgut-lindenau-goodsShed',
  'omk-haus-rundholz-kwLogs-lindenau',
  'smlru-rundholz-lindenau-saw',
  'ssml-schnittholz-saw-westhafen',
  'omk-ziegel-lindenau-freeRamp',
  'otmmk-schotter-mine-lindenau',
  'ot-kohle-lindenau-bw',
  'sax322-stückgut-lindenau-goodsShed',
  'sax316-stückgut-lindenau-goodsShed',
  'sax316gm-stückgut-lindenau-goodsShed',
  'sax349-stückgut-lindenau-goodsShed',
  'sax322cab-getreidesäcke-kwRamp-lindenau',
  'sax316cab-getreidesäcke-kwRamp-lindenau',
  'sax316gmcab-getreidesäcke-kwRamp-lindenau',
  'sax349cab-getreidesäcke-kwRamp-lindenau',
  'sax484-kohle-lindenau-bw',
  'sax484cab-kohle-lindenau-kwCoal',
  'sax416-kohle-lindenau-bw',
  'sax447-kohle-lindenau-bw',
  'sax416cab-kohle-lindenau-kwCoal',
  'sax447cab-kohle-lindenau-kwCoal',
  'seg-kohle-lindenau-bw',
  'segcab-kohle-lindenau-kwCoal',
  'omku-kohle-lindenau-kwCoal',
  'nm-seefisch-westhafen-goodsShed',
  'post4u-post-lindenau-goodsShed',
  'bierwagen-haus-bier-kwRamp-lindenau',
  'esslingen-bier-westhafen-goodsShed',
].map((key) => cases.find((c) => c.key === key)!);

const built = new Map<string, GameState>();

function stage(key: string, phase: string) {
  const id = `ladepruefung:${key}:${phase}`;
  if (!built.has(id)) built.set(id, buildTestLevel(id));
  const s = built.get(id)!;
  const [order] = s.orders;
  return { s, order, wagon: s.vehicles[order.vehicleId] };
}

const spread = (list: typeof cases) => ({
  commodities: new Set(list.map((c) => c.commodity)),
  routes: new Set(list.map((c) => c.route.join('-'))),
  cabs: new Set(list.map((c) => c.brakeCab)),
});

describe('Ladeprüfungen der spielbaren Wagen', () => {
  it('kennt jede Ladeprüfung als Testebene', () => {
    const keys = cases.map((c) => c.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(
      keys.filter((key) => !isTestLevel(`ladepruefung:${key}:arbeit`)),
    ).toEqual([]);
  });

  it('prüft jede Ware, jede Strecke und beide Bremserhausvarianten', () => {
    expect(samples.every(Boolean)).toBe(true);
    expect(spread(samples)).toEqual(spread(cases));
  });

  it.each(samples)(
    '$key nutzt den passenden Auftrag in allen drei Phasen',
    ({ key, commodity }) => {
      const start = stage(key, 'start');
      const working = stage(key, 'arbeit');
      const complete = stage(key, 'fertig');
      const loading = start.order.operation === 'load';
      expect(start.order.phase).toBe('pending');
      expect(working.order.phase).toBe('working');
      expect(complete.order.phase).toBe('ready');
      expect(orderPositioned(working.s, working.order)).toBe(true);
      expect(working.wagon.cargo).toBe(commodity);
      expect(start.wagon.load).toBe(loading ? 0 : start.order.amount);
      expect(working.wagon.load).toBeCloseTo(start.order.amount / 2);
      expect(complete.wagon.load).toBe(loading ? start.order.amount : 0);
      expect(complete.wagon.cargo).toBe(loading ? commodity : 'Leer');
    },
  );

  it('unterscheidet leere, halbvolle und fertige Schnittholzstapel von Rundholz', () => {
    const boards = 'smlru-schnittholz-saw-westhafen';
    const logs = 'smlru-rundholz-lindenau-saw';
    expect(smlLoad(stage(boards, 'start').wagon)).toBe('empty');
    expect(smlLoad(stage(boards, 'arbeit').wagon)).toBe('boards-low');
    expect(smlLoad(stage(boards, 'fertig').wagon)).toBe('boards');
    expect(smlLoad(stage(logs, 'arbeit').wagon)).toBe('logs-low');
    expect(smlLoad(stage(logs, 'fertig').wagon)).toBe('empty');
  });

  it.each(['g', 'gml', 'gmlcab', 'iic13'])(
    'zeichnet in %s braune Kartoffelsäcke und helle Getreidesäcke',
    (key) => {
      const potatoes = stage(`${key}-kartoffeln-kwRamp-lindenau`, 'arbeit');
      const grain = stage(`${key}-getreidesäcke-kwRamp-lindenau`, 'arbeit');
      expect(coveredLoad(potatoes.wagon)).toBe('potatoes');
      expect(coveredLoad(grain.wagon)).toBe('grain');
    },
  );

  it.each([
    'sax322-stückgut-lindenau-goodsShed',
    'sax316-stückgut-lindenau-goodsShed',
    'sax316gm-stückgut-lindenau-goodsShed',
    'sax349-stückgut-lindenau-goodsShed',
    'sax322cab-getreidesäcke-kwRamp-lindenau',
    'sax316cab-getreidesäcke-kwRamp-lindenau',
    'sax316gmcab-getreidesäcke-kwRamp-lindenau',
    'sax349cab-getreidesäcke-kwRamp-lindenau',
    'bierwagen-bier-kwRamp-lindenau',
    'bierwagen-haus-bier-westhafen-goodsShed',
    'esslingen-bier-kwRamp-lindenau',
    'esslingen-bier-westhafen-goodsShed',
    'nm-seefisch-westhafen-goodsShed',
    'fischwagen-seefisch-westhafen-goodsShed',
    'ommk-kohle-lindenau-bw',
    'otmmk-kohle-lindenau-bw',
  ])('%s öffnet in Gegenrichtung die zur Ladestelle weisende Seite', (key) => {
    const work = stage(key, 'arbeit');
    const reverse = stage(key, 'arbeit:gegenrichtung');
    const door = cargoDoorStates(work.s).get(work.wagon.id)!;
    expect(door.door).toBe(1);
    expect(cargoDoorStates(reverse.s).get(reverse.wagon.id)).toEqual({
      door: 1,
      doorSide: -door.doorSide,
    });
  });
});
