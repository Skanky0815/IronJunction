import { describe, expect, it } from 'vitest';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { orderPositioned } from '../../src/simulation/cargo';
import { coveredLoad } from '../../src/rendering/covered-cargo';
import { smlLoad } from '../../src/rendering/sml-vehicle';
import { cargoReviewCases } from '../../src/test-levels/cargo-review-cases';
import { buildTestLevel } from '../../src/test-levels/levels';

const cases = cargoReviewCases();

function stage(key: string, phase: string) {
  const s = buildTestLevel(`ladepruefung:${key}:${phase}`);
  const [order] = s.orders;
  return { s, order, wagon: s.vehicles[order.vehicleId] };
}

describe('Ladeprüfungen der spielbaren Wagen', () => {
  it.each(cases)(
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
    'bierwagen-bier-kwRamp-lindenau',
    'bierwagen-haus-bier-westhafen-goodsShed',
    'esslingen-bier-kwRamp-lindenau',
    'esslingen-bier-westhafen-goodsShed',
    'nm-seefisch-westhafen-goodsShed',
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
