import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { storeState } from '../../src/simulation/economy-state';
import { industry } from '../../src/simulation/industries';
import { validateSave } from '../../src/persistence/save';
import {
  goodsShedLevel,
  goodsShedStockParts,
  quarryLevel,
  quarryStockParts,
} from '../../src/rendering/industry-stock';
import {
  GRAVEL_STOCK_PREFIX,
  quarryPlantParts,
} from '../../src/rendering/quarry-plant-model';
import {
  GOODS_SHED_STOCK_ID,
  goodsShedParts,
} from '../../src/rendering/village-goods-shed';
import { coalCraneFrame } from '../../src/rendering/coal-crane-state';
import { coalCraneSites } from '../../src/simulation/coal-sites';

const capacity = (
  s: GameState,
  id: 'mine' | 'goodsShed' | 'bw',
  commodity: string,
) => industry(id, s).stores.find((x) => x.commodity === commodity)!.capacity;

function set(s: GameState, id: 'mine' | 'goodsShed', c: string, share: number) {
  const store = s.economy.industries
    .find((i) => i.id === id)!
    .stores.find((x) => x.commodity === c)!;
  const amount = capacity(s, id, c) * share,
    delta = amount - store.amount;
  store.amount = amount;
  if (delta > 0) store.produced += delta;
  else store.consumed -= delta;
}

function filled(s: GameState, mine: number, shed: number) {
  set(s, 'mine', 'Schotter', mine);
  set(s, 'goodsShed', 'Stückgut', shed);
  set(s, 'goodsShed', 'Expressgut', 0);
  set(s, 'goodsShed', 'Post', 0);
  set(s, 'goodsShed', 'Kartoffeln', 0);
  return s;
}

const top = (parts: ReturnType<typeof quarryStockParts>) =>
  Math.max(
    ...parts.flatMap((p) =>
      p.shapes.flatMap((shape) =>
        'points' in shape ? shape.points.map((q) => q.z) : [],
      ),
    ),
  );

describe('Sichtbarer Lagerbestand an Schotterwerk und Güterschuppen', () => {
  it('reads only the physical stores, not wagon loads', () => {
    const s = filled(createWorld(), 1, 0);
    for (const v of Object.values(s.vehicles))
      if (v.kind === 'wagon') v.load = v.capacity;
    expect(quarryLevel(s)).toBe(4);
    expect(goodsShedLevel(s)).toBe(0);
  });

  it('grows the gravel heap on its fixed place from step to step', () => {
    const n = createWorld().network;
    expect(quarryStockParts(n, 0)).toEqual([]);
    const heights = [1, 2, 3, 4].map((l) => top(quarryStockParts(n, l)));
    for (let i = 1; i < heights.length; i++)
      expect(heights[i]).toBeGreaterThan(heights[i - 1]);
    const places = [1, 4].map((l) => quarryStockParts(n, l)[0].position);
    expect(places[0]).toEqual(places[1]);
  });

  it('adds parcels at the ramp in a fixed order', () => {
    const n = createWorld().network;
    expect(goodsShedStockParts(0, n)).toEqual([]);
    const shapes = (l: number) => goodsShedStockParts(l, n)[0].shapes;
    for (let l = 2; l <= 4; l++) {
      expect(shapes(l).length).toBeGreaterThan(shapes(l - 1).length);
      expect(shapes(l).slice(0, shapes(l - 1).length)).toEqual(shapes(l - 1));
    }
  });

  it('keeps the full stock in the lab models only', () => {
    expect(
      quarryPlantParts().some((p) => p.id.startsWith(GRAVEL_STOCK_PREFIX)),
    ).toBe(true);
    expect(goodsShedParts().some((p) => p.id === GOODS_SHED_STOCK_ID)).toBe(
      true,
    );
  });

  it('shows the same steps after saving and loading', () => {
    const s = filled(createWorld(), 0.5, 0.25);
    const loaded = validateSave(structuredClone(s));
    expect([quarryLevel(loaded), goodsShedLevel(loaded)]).toEqual([
      quarryLevel(s),
      goodsShedLevel(s),
    ]);
  });

  it('lets the existing coal bunker follow the real Bw store', () => {
    const s = createWorld(),
      site = coalCraneSites(s.network)[0],
      store = storeState(s, 'bw', 'Kohle')!;
    store.amount = 0;
    const empty = coalCraneFrame(s, site).fill;
    store.amount = capacity(s, 'bw', 'Kohle');
    expect(empty).toBe(0);
    expect(coalCraneFrame(s, site).fill).toBe(1);
  });
});
