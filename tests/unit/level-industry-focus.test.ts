import {
  centeredScale,
  clampToElement,
} from '../../src/rendering/camera-bounds';
import { centerOn, toWorld } from '../../src/rendering/camera-transform';
import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import {
  circularArc,
  composite,
  offsetSample,
} from '../../src/simulation/geometry';
import { loadingZone } from '../../src/simulation/loading-zones';
import {
  industryAt,
  industryView,
  industryFocusPoint,
} from '../../src/rendering/industry-focus';
import { quarryPlacement } from '../../src/rendering/quarry-placement';
import { jumpView, levelTargets } from '../../src/ui/jump/jump-targets';
import { liftPoint } from '../../src/rendering/track-projection';
import {
  viewAngle,
  viewElevation,
  setViewAngle,
} from '../../src/rendering/modular/assembly';

it.each(stationKeys)(
  'uses the same local industry destination for dialog and jump at %s',
  (id) => {
    const level = levelData(id);
    const s = startStation(id, false);
    const targets = levelTargets(level);
    for (const site of level.sites) {
      const view = industryView(s.network, site.id);
      if (site.external) {
        expect(view).toBeNull();
        expect(targets.some((t) => t.id === site.id)).toBe(false);
        continue;
      }
      expect(view, site.name).not.toBeNull();
      expect(jumpView(s.network, site.id)).toEqual(view);
      expect(targets.some((t) => t.id === site.id)).toBe(true);
      if (site.id !== level.camera.depotSite)
        expect(industryAt(s, view!.point), site.name).toBe(site.id);
    }
  },
);

it('limits padded building areas to their actual bounds and uses their center', () => {
  const s = startStation('falkenried', false);
  const area = levelData('falkenried').camera.areas!.find(
    (a) => a.id === 'saw',
  )!;
  const center = { x: area.x + area.w / 2, y: area.y + area.h / 2 };
  expect(industryFocusPoint(s.network, area.id)).toEqual(center);
  for (const side of [-1, 1]) {
    const edge = center.x + side * (area.w / 2 + area.padding!);
    expect(industryAt(s, { ...center, x: edge })).toBe(area.id);
    expect(industryAt(s, { ...center, x: edge + side * 0.1 })).toBeUndefined();
  }
});

it('resolves the operator of a chute from the local siding even if its ID differs', () => {
  const s = startStation('falkenried', false);
  const level = levelData('falkenried'),
    sites = level.sites;
  try {
    level.sites = sites.map((site) =>
      site.id === 'mine' ? { ...site, id: 'kwLogs' } : site,
    );
    s.economy.industries = s.economy.industries.map((site) =>
      site.id === 'mine' ? { ...site, id: 'kwLogs' } : site,
    );
    const { x, y } = quarryPlacement(s.network);
    expect(industryAt(s, { x, y })).toBe('kwLogs');
    expect(industryFocusPoint(s.network, 'kwLogs')).toEqual({ x, y });
    expect(industryFocusPoint(s.network, 'mine')).toBeNull();
  } finally {
    level.sites = sites;
  }
});

it('follows a curved raised secondary loading section across camera angles', () => {
  const s = startStation('westhafen', false);
  const geometry = composite(
    circularArc({ x: 4000, y: 4200 }, 100, 0, Math.PI / 2),
  );
  geometry.profile = [
    [0, 6],
    [geometry.length, 6],
  ];
  const network = {
    ...s.network,
    edges: { ...s.network.edges, k3: { ...s.network.edges.k3, geometry } },
  };
  const state = { ...s, network };
  const { low, high, side } = loadingZone(network, 'k3');
  const angle = viewAngle(),
    elevation = viewElevation();
  try {
    for (const turn of [0, Math.PI / 2, Math.PI]) {
      setViewAngle(turn, 0.65);
      const hit = (d: number, offset: number) =>
        industryAt(
          state,
          liftPoint(offsetSample(geometry, d, side * offset), 6),
        );
      expect(hit(high - 2, 4)).toBe('k2');
      expect(hit(low + 2, 4)).toBe('k2');
      expect(hit(high - 2, -4)).toBeUndefined();
      expect(hit(high - 2, 2)).toBeUndefined();
      expect(hit(high + 2, 4)).toBeUndefined();
    }
  } finally {
    setViewAngle(angle, elevation);
  }
});

it('uses the next available section when the main loading track is absent', () => {
  const s = startStation('westhafen', false);
  const edges = { ...s.network.edges };
  delete edges.k2;
  const network = { ...s.network, edges };
  const point = industryFocusPoint(network, 'k2');
  expect(point).not.toBeNull();
  expect(industryAt({ ...s, network }, point!)).toBe('k2');
  expect(industryFocusPoint({ ...network, stations: [] }, 'k2')).toBeNull();
});

it('centers a local industry destination near the map boundary without changing the map limits', () => {
  const s = startStation('falkenried', false);
  const n = s.network;
  for (const id of ['mine', 'saw', 'goodsShed'] as const) {
    const target = industryView(n, id)!;
    for (const rotation of [0, Math.PI / 4, Math.PI]) {
      const size = { clientWidth: 1200, clientHeight: 684 };
      const view = {
        scale: target.scale,
        tx: 0,
        ty: 0,
        rotation,
        squash: 0.87,
      };
      view.scale = centeredScale(n, view, size, target.point);
      Object.assign(view, centerOn(view, target.point, size));
      clampToElement(view, n, size);
      const center = toWorld(view, { x: 600, y: 342 });
      expect(center.x).toBeCloseTo(target.point.x);
      expect(center.y).toBeCloseTo(target.point.y);
      expect(industryAt(s, center)).toBe(id);
    }
  }
});
