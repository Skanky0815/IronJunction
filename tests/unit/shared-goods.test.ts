import { createWorld } from '../../src/simulation/world';
import { expect, it } from 'vitest';
import { coveredLoad } from '../../src/rendering/covered-cargo';
import { g10Parts } from '../../src/rendering/g10-model';
import { iic13Parts } from '../../src/rendering/iic13-model';
import { gmlParts } from '../../src/rendering/gml-model';
import { omkCargo } from '../../src/rendering/omk-loads';
import { ommkParts } from '../../src/rendering/ommk-model';
import { smlCargo } from '../../src/rendering/sml-cargo';
import { ssmlCargo } from '../../src/rendering/ssml-cargo';
import { sawmillYard } from '../../src/rendering/sawmill-yard';
import { sawmillSupplies } from '../../src/rendering/sawmill-stock';
import { luggageCrate } from '../../src/rendering/luggage-crate';
import { LOG_BARK, LOG_CUT } from '../../src/rendering/round-log';
import { COAL, GRAVEL } from '../../src/rendering/bulk-surface';
import { coalPile } from '../../src/rendering/coal-bunker-geometry';
import { gravelStockParts } from '../../src/rendering/quarry-plant-model';
import { freeRamp } from '../../src/rendering/village-goods-shed';
import { rampStockItems } from '../../src/rendering/village-goods-ramp';
import type { Part } from '../../src/rendering/modular/assembly';

const cargo = (parts: Part[]) => parts.filter((p) => p.id.includes('cargo:'));
const shapes = (parts: Part[]) => parts.flatMap((p) => p.shapes);

it('keeps the correct cargo behind each sliding door, including empty wagons', () => {
  for (const [name, amount, expected] of [
    ['Schnittholz', 12, 'boards'],
    ['Stückgut', 10, 'crates'],
    ['Stückgut', 0, 'empty'],
    ['Malz', 12, 'malt'],
    ['Mehl', 12, 'flour'],
    ['Zucker', 12, 'sugar'],
    ['Salz', 12, 'salt'],
    ['Konserven', 10, 'cans'],
    ['Weißblech', 12, 'tinplate'],
    ['Leere Fässer', 4, 'barrels'],
    ['Leere Stückgutkisten', 4, 'returns'],
  ] as const) {
    const load = coveredLoad({ cargo: name, load: amount });
    expect(coveredLoad({ cargo: name, load: 0 })).toBe('empty');
    for (const parts of [
      g10Parts('open', load),
      g10Parts('plainOpen', load),
      gmlParts(false, load),
      gmlParts(true, load),
      iic13Parts(load),
    ]) {
      expect(cargo(parts).map((p) => p.id.split(':').at(-1))).toEqual(
        expected === 'empty' ? [] : [expected],
      );
    }
  }
});

it('matches bark and both cut ends in transverse and longitudinal stacks', () => {
  for (const p of [
    ...cargo(smlCargo('logs')).filter((p) => p.id.endsWith(':logs')),
    ...omkCargo('timber'),
    ...sawmillYard().filter((p) => p.id.includes(':logs')),
  ]) {
    const bark = p.shapes.filter((s) => s.color === LOG_BARK);
    expect(bark.length).toBeGreaterThan(0);
    expect(
      p.shapes.filter((s) => s.color === LOG_CUT && s.material === 'cargoWood'),
    ).toHaveLength(2 * bark.length);
  }
});

it('keeps sawn timber separate from logs and within the deck', () => {
  for (const parts of [
    smlCargo('boards'),
    ssmlCargo('boards'),
    g10Parts('boards'),
    gmlParts(false, 'boards'),
    sawmillYard(),
  ]) {
    const boards = shapes(parts).filter(
      (s) => s.kind === 'box' && s.faceStyles?.xMin?.material === 'cargoWood',
    );
    expect(boards.length).toBeGreaterThan(0);
    for (const board of boards)
      if (board.kind === 'box') {
        expect(board.material).toBe('cargoWood');
        expect(board.from.y).toBeGreaterThanOrEqual(-1.21);
        expect(board.from.y + board.size.y).toBeLessThanOrEqual(1.21);
      }
  }
});

it('uses the same stone finish for wagons and their respective stores', () => {
  for (const [load, rock, stock] of [
    ['coal', COAL, coalPile(0, 0, 3, 4, 1)],
    ['gravel', GRAVEL, shapes(gravelStockParts(1))],
  ] as const) {
    for (const group of [
      stock,
      shapes(omkCargo(load)),
      shapes(
        cargo(ommkParts(load === 'coal' ? 'normalCabCoal' : 'highCabGravel')),
      ),
    ]) {
      expect(group.length).toBeGreaterThan(100);
      expect(
        group.every(
          (s) => s.color === rock.color && s.material === rock.material,
        ),
      ).toBe(true);
    }
    expect(omkCargo(load, 0)).toEqual([]);
  }
  expect(coalPile(0, 0, 3, 4, 0)).toEqual([]);
});

it('adds supplies independently and seats each upper crate on its own base', () => {
  const n = createWorld().network;
  for (let level = 0; level <= 4; level++) {
    const supplies = sawmillSupplies(level, n);
    expect(supplies).toHaveLength(level);
    for (const p of supplies) expect(p.shapes).toEqual(luggageCrate('medium'));
  }
  const r = freeRamp();
  const crates = rampStockItems(r).flatMap((item) => {
    const s = item[0];
    if (s.kind !== 'box' || s.material !== 'cargoWood') return [];
    return [
      {
        x: s.from.x + s.size.x / 2,
        y: s.from.y + s.size.y / 2,
        z: s.from.z,
        top: Math.max(
          ...item.map((p) => (p.kind === 'box' ? p.from.z + p.size.z : 0)),
        ),
      },
    ];
  });
  const stacked = crates.filter((c) => c.z > r.height);
  expect(stacked.length).toBeGreaterThan(0);
  for (const c of stacked) {
    const lower = crates.find(
      (b) => b.z === r.height && Math.hypot(c.x - b.x, c.y - b.y) < 0.001,
    );
    expect(lower?.top).toBeCloseTo(c.z);
  }
});
