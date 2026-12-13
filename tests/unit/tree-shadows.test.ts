import { describe, expect, it } from 'vitest';
import { Sphere } from 'three';
import type { ExternalTexture, Object3D } from 'three';
import {
  FOREST_TREE_COUNT,
  FOREST_UNDERSTORY_COUNT,
} from '../../src/rendering/tree-study-forest';
import { createWorld } from '../../src/simulation/world';
import { cameraBounds } from '../../src/rendering/camera-bounds';
import { centerOn } from '../../src/rendering/camera-transform';
import { daylightAt } from '../../src/rendering/daylight';
import { HEIGHT_SLANT } from '../../src/rendering/modular/assembly';
import { SETTLEMENT_TREES } from '../../src/rendering/settlement-layout';
import {
  createShadowCache,
  shadowFitKey,
} from '../../src/rendering/three/shadow-cache';
import { fitCameraShadow } from '../../src/rendering/three/shadow-fit';
import type { Vec3 } from '../../src/rendering/three/shadow-fit';
import { sharedUniforms } from '../../src/rendering/three/three-materials';
import { createTrees } from '../../src/rendering/three/three-trees';
import {
  CANOPY,
  canopyCells,
  CARD_HEIGHT,
  MAX_SUN_TAN,
  selectCanopy,
  selectCards,
  sunCard,
  sunCardPoint,
  treeBox,
} from '../../src/rendering/three/tree-cards';
import { vegetationExclusions } from '../../src/rendering/vegetation-exclusions';
import { expandForests } from '../../src/rendering/vegetation-forest';
import {
  planVegetation,
  vegetationArea,
  vegetationFootprint,
} from '../../src/rendering/vegetation-layout';
import type { VegetationSite } from '../../src/rendering/vegetation-layout';
import {
  CARD_ALPHA,
  CARD_DEPTH_SHARE,
  CARD_HEIGHT_SHARE,
  vegetationHeight,
} from '../../src/rendering/vegetation-orientation';
import {
  CANOPY_STRIDE,
  canopySites,
  castsOwnShadow,
  splitShadowTrees,
} from '../../src/rendering/vegetation-shadows';
import {
  TREE_FRAGMENT,
  TREE_SHADOW_FRAGMENT,
} from '../../src/rendering/three/tree-shader';

const VIEWPORT = { clientWidth: 1440, clientHeight: 900 };
const BOUNDS = { x: -5, y: -11, width: 10, height: 12 };
const unit = (v: Vec3) => {
  const n = Math.hypot(v.x, v.y, v.z);
  return { x: v.x / n, y: v.y / n, z: v.z / n };
};
const sunAt = (hour: number) => {
  const [x, y, z] = daylightAt(hour * 3600).sun;
  return unit({ x, y, z: Math.max(z, 0.12) });
};
const ground = (p: Vec3, sun: Vec3) => ({
  x: p.x - (sun.x * p.z) / sun.z,
  y: p.y - (sun.y * p.z) / sun.z,
});

function viewAt(x: number, y: number, scale = 12) {
  const view = { scale, tx: 0, ty: 0, rotation: Math.PI / 4 };
  return { ...view, ...centerOn(view, { x, y }, VIEWPORT) };
}
const fitAt = (x: number, y: number, hour = 12, scale = 12) =>
  fitCameraShadow(viewAt(x, y, scale), VIEWPORT, [
    ...daylightAt(hour * 3600).sun,
    1,
  ]);

const network = createWorld().network;
const planned = planVegetation(
  7,
  vegetationArea(cameraBounds(network)),
  vegetationExclusions(network),
);
const settlement: VegetationSite[] = SETTLEMENT_TREES.map((tree) => ({
  ...tree,
  bounds: vegetationFootprint(tree.kind, tree.x, tree.y, tree.scale),
}));

describe('sun-facing tree card', () => {
  it('stands upright and square to the sun in every hour of the day', () => {
    for (const hour of [7, 8, 10, 12, 16, 18, 19]) {
      const sun = sunAt(hour),
        card = sunCard(sun);
      expect(Math.hypot(card.x, card.y)).toBeCloseTo(1, 9);
      expect(card.x * sun.x + card.y * sun.y).toBeCloseTo(0, 9);
      const top = sunCardPoint({ x: 3, y: 4, scale: 1 }, { x: 0, y: -8 }, card);
      expect([top.x, top.y]).toEqual([3, 4]);
      expect(top.z).toBeGreaterThan(0);
    }
  });

  it('shows the sun the picture the camera sees from the same side', () => {
    const card = sunCard(unit({ x: 0, y: 0.64, z: 0.76 }));
    expect(card.x).toBeCloseTo(1, 9);
    expect(card.y).toBeCloseTo(0, 9);
  });

  it('throws the shadow a sun-facing billboard would throw', () => {
    for (const hour of [8, 12, 17]) {
      const sun = sunAt(hour),
        flat = Math.hypot(sun.x, sun.y),
        card = sunCard(sun),
        site = { x: 0, y: 0, scale: 1.1 },
        tip = ground(sunCardPoint(site, { x: 0, y: -10 }, card), sun),
        seen =
          CARD_DEPTH_SHARE * sun.z + (CARD_HEIGHT_SHARE * flat) / HEIGHT_SLANT;
      expect(Math.hypot(tip.x, tip.y)).toBeCloseTo((11 * seen) / sun.z, 6);
      expect(tip.x * sun.x + tip.y * sun.y).toBeLessThan(0);
    }
  });

  it('grows longer shadows as the sun sinks', () => {
    const length = (hour: number) => {
      const sun = sunAt(hour),
        tip = ground(
          sunCardPoint(
            { x: 0, y: 0, scale: 1 },
            { x: 0, y: -10 },
            sunCard(sun),
          ),
          sun,
        );
      return Math.hypot(tip.x, tip.y);
    };
    expect(length(8)).toBeGreaterThan(length(10));
    expect(length(10)).toBeGreaterThan(length(12));
    expect(length(18)).toBeGreaterThan(length(16));
  });

  it('stays finite under a vertical sun', () => {
    expect(sunCard({ x: 0, y: 0, z: 1 }).rise).toBe(CARD_HEIGHT);
    expect(sunCard(unit({ x: 0.01, y: 0, z: 1 })).rise).toBeCloseTo(
      CARD_DEPTH_SHARE * MAX_SUN_TAN + CARD_HEIGHT,
      9,
    );
  });

  it('shares the height model of the camera card', () => {
    expect(CARD_DEPTH_SHARE + CARD_HEIGHT_SHARE).toBe(1);
    expect(vegetationHeight(Math.atan(1 / HEIGHT_SLANT))).toBeCloseTo(1, 9);
  });
});

describe('alpha of the baked picture', () => {
  it('cuts the shadow with the threshold the visible card uses', () => {
    expect(TREE_FRAGMENT).toContain(`), ${CARD_ALPHA});`);
    expect(TREE_SHADOW_FRAGMENT).toContain(`< ${CARD_ALPHA}) discard`);
    for (const shader of [TREE_FRAGMENT, TREE_SHADOW_FRAGMENT])
      expect(shader).toContain('coverage(');
  });
});

describe('single trees and woodland', () => {
  const trees = [...expandForests(planned), ...settlement],
    { single, woodland } = splitShadowTrees(trees);

  it('gives every placed tree in town its own shadow', () => {
    expect(settlement.every(castsOwnShadow)).toBe(true);
    for (const tree of settlement) expect(single).toContain(tree);
  });

  it('keeps every member of a forest site out of the shadow pass', () => {
    const groups = planned.filter((s) => s.kind === 'forest');
    const members = expandForests(groups);
    expect(groups.length).toBeGreaterThan(7000);
    expect(members.length).toBe(
      groups.length * (FOREST_TREE_COUNT + FOREST_UNDERSTORY_COUNT),
    );
    expect(members.some(castsOwnShadow)).toBe(false);
    expect(single.length + woodland.length).toBe(trees.length);
  });

  it('casts for a few hundred trees, not for the woodland', () => {
    expect(single.length).toBeGreaterThan(200);
    expect(single.length).toBeLessThan(800);
    expect(woodland.length).toBeLessThan(250000);
    expect(single.some((s) => s.woodland || s.kind === 'forest')).toBe(false);
  });

  it('describes the canopy by one entry per forest site', () => {
    const data = canopySites(planned),
      forests = planned.filter((s) => s.kind === 'forest');
    expect(data.length).toBe(forests.length * CANOPY_STRIDE);
    expect(data[0]).toBeCloseTo(forests[0].x, 3);
    expect(data[2]).toBeCloseTo(forests[0].scale, 6);
  });
});

describe('trees inside the shadow box', () => {
  const sites = new Float32Array(
    settlement.flatMap((tree) => [tree.x, tree.y, tree.scale]),
  );
  const pick = (x: number, y: number, hour = 12) => {
    const fit = fitAt(x, y, hour),
      out = new Float32Array(sites.length);
    return selectCards(
      sites,
      BOUNDS,
      sunCard(fit.direction).rise,
      treeBox(fit),
      out,
    );
  };

  it('takes the trees around the view and drops the far ones', () => {
    expect(pick(640, 290)).toBeGreaterThan(5);
    expect(pick(640, 290)).toBeLessThanOrEqual(settlement.length);
    expect(pick(-1500, 900)).toBe(0);
  });

  it('copies position and size of each selected tree unchanged', () => {
    const fit = fitAt(640, 290),
      out = new Float32Array(sites.length),
      count = selectCards(sites, BOUNDS, 1.5, treeBox(fit), out);
    for (let i = 0; i < count; i++) {
      const at = settlement.findIndex(
        (tree) =>
          Math.fround(tree.x) === out[i * 3] &&
          Math.fround(tree.y) === out[i * 3 + 1],
      );
      expect(at).toBeGreaterThanOrEqual(0);
      expect(out[i * 3 + 2]).toBe(Math.fround(settlement[at].scale));
    }
  });

  it('drops trees toward the sun whose shadow cannot reach the view', () => {
    const fit = fitAt(640, 290, 8),
      { x, y } = fit.direction,
      flat = Math.hypot(x, y),
      at = (distance: number) =>
        new Float32Array([
          fit.center.x + (x / flat) * distance,
          fit.center.y + (y / flat) * distance,
          1,
        ]),
      picked = (distance: number) =>
        selectCards(
          at(distance),
          BOUNDS,
          sunCard(fit.direction).rise,
          treeBox(fit),
          new Float32Array(3),
        );
    expect(picked(fit.half + 20)).toBe(1);
    expect(picked(fit.half + 400)).toBe(0);
    expect(picked(-fit.half - 400)).toBe(0);
  });

  it('selects canopy by cells and only those near the box', () => {
    const data = canopySites(planned),
      cells = canopyCells(data),
      out = new Float32Array(data.length),
      near = selectCanopy(cells, treeBox(fitAt(200, 560, 12, 6)), out),
      total = data.length / CANOPY_STRIDE;
    expect(cells.reduce((sum, cell) => sum + cell.sites.length, 0)).toBe(
      data.length,
    );
    expect(near).toBeGreaterThan(10);
    expect(near).toBeLessThan(total / 20);
    expect(CANOPY.levels.at(-1)).toBe(1);
  });
});

describe('shadow map reuse with trees', () => {
  const texture = () => null as unknown as ExternalTexture,
    card = {
      source: {} as never,
      bounds: BOUNDS,
      sites: new Float32Array(settlement.flatMap((t) => [t.x, t.y, t.scale])),
    },
    view = [0, 1, HEIGHT_SLANT, 1];

  function grove() {
    const trees = createTrees(
      texture,
      sharedUniforms(),
      new Sphere(),
      {} as Object3D,
    );
    trees.pending.cards.push(card);
    trees.pending.canopy.push(canopySites(planned));
    return trees;
  }
  function cast(trees: ReturnType<typeof grove>, x: number, hour = 12) {
    const fit = fitAt(x, 290, hour),
      casters: Object3D[] = [],
      seen: number[] = [];
    trees.aim(fit, shadowFitKey(fit), view, true);
    trees.cast(casters, seen);
    return { key: shadowFitKey(fit), casters, seen };
  }

  it('casts one instanced draw per template plus one for the canopy', () => {
    const trees = grove(),
      { casters } = cast(trees, 640);
    expect(casters.length).toBe(2);
    expect(trees.counts().treeGroups).toBe(1);
    expect(trees.counts().treeCards).toBeGreaterThan(5);
    expect(trees.shown.length).toBe(2);
  });

  it('keeps visible cards and restores the canopy at the same camera pose', () => {
    const trees = grove(),
      fit = fitAt(640, 290, 12);
    cast(trees, 640);
    const before = trees.counts();
    expect(before.canopies).toBeGreaterThan(0);
    trees.releaseCanopies();
    trees.aim(fit, shadowFitKey(fit), view, false);
    expect(trees.counts()).toEqual({ ...before, canopies: 0 });
    cast(trees, 640);
    expect(trees.counts()).toEqual(before);
  });

  it('keeps the shadow map while camera and sun stand still', () => {
    const trees = grove(),
      cache = createShadowCache();
    for (const [x, hour, stale] of [
      [640, 12, true],
      [640, 12, false],
      [640, 12, false],
      [700, 12, true],
      [700, 12, false],
      [700, 16, true],
    ] as const) {
      const next = cache.casters(),
        { key, seen } = cast(trees, x, hour);
      next.push(...seen);
      expect(cache.stale(key)).toBe(stale);
    }
  });

  it('redraws when a tree enters the box under an unchanged fit', () => {
    const cache = createShadowCache(),
      first = cache.casters();
    first.push(-2, 4);
    expect(cache.stale('fit')).toBe(true);
    const same = cache.casters();
    same.push(-2, 4);
    expect(cache.stale('fit')).toBe(false);
    const more = cache.casters();
    more.push(-2, 5);
    expect(cache.stale('fit')).toBe(true);
  });

  it('draws no tree anywhere once nothing is near', () => {
    const trees = grove(),
      fit = fitAt(-1500, -400);
    trees.aim(fit, shadowFitKey(fit), view, true);
    expect(trees.counts().treeCards).toBe(0);
    expect(trees.shown.length).toBe(1);
  });
});
