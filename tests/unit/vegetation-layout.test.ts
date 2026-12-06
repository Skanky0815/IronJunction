import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { sample } from '../../src/simulation/geometry';
import { cameraBounds } from '../../src/rendering/camera-bounds';
import { FIELD_AREAS, TOWN_AREA } from '../../src/rendering/landscape-layout';
import {
  planVegetation,
  vegetationArea,
  vegetationFootprint,
} from '../../src/rendering/vegetation-layout';
import { floorOutline } from '../../src/rendering/woodland-floor';
import { woodlandFloorSites } from '../../src/rendering/terrain/map-terrain';
import { vegetationYaw } from '../../src/rendering/vegetation-model';
import { vegetationExclusions } from '../../src/rendering/vegetation-exclusions';
import {
  overlapsVegetation,
  VegetationSpace,
} from '../../src/rendering/vegetation-space';

const network = createWorld().network;
const limits = cameraBounds(network);
const area = vegetationArea(limits);
const exclusions = vegetationExclusions(network);

describe('räumliche Bepflanzung der gesamten Karte', () => {
  it('hält auch gedrehten Waldboden innerhalb der geprüften Freihaltefläche', () => {
    for (let pose = 0; pose < 8; pose++) {
      const box = vegetationFootprint('forest', 0, 0, 1);
      const floor = floorOutline(0, 0, 1.08, vegetationYaw('forest', pose));
      for (let i = 0; i < floor.length; i += 2) {
        expect(floor[i]).toBeGreaterThanOrEqual(box.left);
        expect(floor[i]).toBeLessThanOrEqual(box.right);
        expect(floor[i + 1]).toBeGreaterThanOrEqual(box.top);
        expect(floor[i + 1]).toBeLessThanOrEqual(box.bottom);
      }
    }
  });
  it('ist reproduzierbar, dicht und enthält alle Baum- und Straucharten', () => {
    const sites = planVegetation(42, area, exclusions);
    expect(sites).toEqual(planVegetation(42, area, exclusions));
    expect(sites.some((site) => site.kind !== 'forest' && site.woodland)).toBe(
      true,
    );
    expect(sites).not.toEqual(planVegetation(43, area, exclusions));
    expect(sites.filter((s) => s.kind === 'forest').length).toBeGreaterThan(
      500,
    );
    expect(woodlandFloorSites(sites).length).toBeGreaterThan(500);
    expect(new Set(sites.map((s) => s.kind))).toEqual(
      new Set([
        'forest',
        'oak',
        'oak-autumn',
        'maple',
        'beech',
        'birch',
        'spruce',
        'hazel',
        'bramble',
        'sapling',
      ]),
    );
    for (const site of sites) {
      expect(site.pose).toBeGreaterThanOrEqual(0);
      expect(site.pose).toBeLessThan(site.kind === 'forest' ? 8 : 4);
      expect(site.bounds.left).toBeGreaterThanOrEqual(area.left);
      expect(site.bounds.right).toBeLessThanOrEqual(area.right);
      expect(site.bounds.top).toBeGreaterThanOrEqual(area.top);
      expect(site.bounds.bottom).toBeLessThanOrEqual(area.bottom);
    }
  });
  it('hält Felder, Ortsfläche, Zufahrten, Wasser und Betriebsanlagen frei', () => {
    const sites = planVegetation(2026, area, exclusions);
    for (const site of sites) {
      expect(exclusions.blocked(site.bounds)).toBe(false);
      for (const reserved of [...FIELD_AREAS, TOWN_AREA])
        expect(overlapsVegetation(site.bounds, reserved)).toBe(false);
    }
  });
  it('hält auch die tatsächlich gesampelten Gleise samt Sichtabstand frei', () => {
    const sites = planVegetation(42, area, exclusions);
    for (const edge of Object.values(network.edges))
      for (let d = 0; d <= edge.geometry.length; d += 11) {
        const p = sample(edge.geometry, d);
        const clearance = {
          left: p.x - 5,
          right: p.x + 5,
          top: p.y - 5,
          bottom: p.y + 5,
        };
        expect(
          sites.some((site) => overlapsVegetation(site.bounds, clearance)),
        ).toBe(false);
      }
  });
  it('findet Hindernisse auch an negativen Koordinaten und Zellgrenzen', () => {
    const space = new VegetationSpace();
    space.add({ left: -35, top: -1, right: 2, bottom: 40 });
    expect(space.blocked({ left: -36, top: 31, right: -34, bottom: 33 })).toBe(
      true,
    );
    expect(space.blocked({ left: 3, top: 31, right: 4, bottom: 33 })).toBe(
      false,
    );
  });
});
