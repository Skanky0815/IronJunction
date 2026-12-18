import {
  locomotiveMaterials,
  workshopMaterials,
} from '../../src/rendering/workshop-materials';
import type { Texture } from '../../src/rendering/scene';
import { vehiclePoses } from '../../src/simulation/track';
import { RAIL_LEVEL } from '../../src/rendering/track-style';
import { atOutdoorStand } from '../../src/test-levels/levels/e2e-bw-wartung';
import {
  stageHit,
  stageInUse,
  workshopSite,
} from '../../src/rendering/workshop-site';
import { project } from '../../src/rendering/modular/assembly';
import { expect, it } from 'vitest';
import { placedT3Parts } from '../../src/rendering/t3-model';
import { placedG81Parts } from '../../src/rendering/g81-model';
import { placedP8Parts } from '../../src/rendering/p8-model';
import { placedT11Parts } from '../../src/rendering/t11-model';
import { placedS9Parts } from '../../src/rendering/s9-model';
import { placedG3Parts } from '../../src/rendering/g3-model';
import {
  workshopParts,
  workshopStage,
  stageAnchor,
  workshopMotion,
  swivelDoor,
} from '../../src/rendering/workshop-model';
import { point, transform } from '../../src/rendering/modular/assembly';

it.each([
  placedT3Parts,
  placedT11Parts,
  placedG81Parts,
  placedP8Parts,
  placedS9Parts,
  placedG3Parts,
])('keeps the door and fireman in the engine frame', (make) => {
  const door = (a: number) =>
    make(a).find((p) => p.id.endsWith(':smokebox-door'))!;
  const rest = door(0);
  expect(swivelDoor(rest, 0)).toEqual(rest);
  const frame = (a: number, t: number) =>
    workshopParts(door(a), workshopMotion(t, 120 - t));
  const open = frame(0, 4);
  expect(open[0].angle).toBeGreaterThan(Math.PI / 2);
  expect(open.some((p) => p.id === 'personnel:fireman:torso')).toBe(true);
  expect(frame(0, 1).some((p) => p.id.includes('fireman'))).toBe(false);
  expect(frame(0, 119)[0].angle).toBeCloseTo(frame(0, 1)[0].angle);
  expect(frame(0, 6).find((p) => p.id === 'ash')!.angle).not.toBe(
    open.find((p) => p.id === 'ash')!.angle,
  );
  for (const a of [Math.PI, 0.57]) {
    const turned = frame(a, 4);
    open.forEach((p, i) => {
      const q = transform(p.position, point(), a);
      expect(turned[i].position.x).toBeCloseTo(q.x);
      expect(turned[i].position.y).toBeCloseTo(q.y);
      expect(turned[i].position.z).toBeCloseTo(q.z);
    });
  }
});

it('swaps the stationary stage and ash cart for the working model', () => {
  const s = atOutdoorStand('pit');
  const site = workshopSite(s.network)!;
  const stage = project(
    transform(point(1.12, -0.22, 1.2), site.position, site.angle),
  );
  const cart = project(
    transform(point(0.71, -1.32, 0.3), site.position, site.angle),
  );
  expect(stageHit(s, stage, 32)).toEqual(site.goal);
  expect(stageHit(s, cart, 32)).toEqual(site.goal);
  const c = s.consists[0];
  c.head = site.goal.distance;
  c.service = { kind: 'smokebox', remaining: 120 };
  expect(stageInUse(s)).toBe(true);
  expect(stageHit(s, stage, 32)).toBeNull();
  delete c.service;
  expect(stageHit(s, cart, 32)).toEqual(site.goal);
});

it('aligns the idle equipment with the T 3 door at the outdoor stop', () => {
  const s = atOutdoorStand('workshop');
  const site = workshopSite(s.network)!;
  const [pose] = vehiclePoses(s);
  const door = placedT3Parts(pose.angle).find((p) =>
    p.id.endsWith(':smokebox-door'),
  )!;
  const active = workshopParts(door, workshopMotion(4, 116)).find(
    (p) => p.id === 'stage',
  )!;
  const world = transform(
    active.position,
    point(pose.x, pose.y, RAIL_LEVEL),
    0,
  );
  expect(site.position.x).toBeCloseTo(world.x, 5);
  expect(site.position.y).toBeCloseTo(world.y, 5);
  expect(site.position.z).toBeCloseTo(world.z);
  expect(site.angle).toBeCloseTo(active.angle);
  const localDoor = placedT3Parts().find((p) =>
    p.id.endsWith(':smokebox-door'),
  )!;
  const local = workshopParts(localDoor, workshopMotion(4, 116)).find(
    (p) => p.id === 'stage',
  )!;
  expect(workshopStage(0, undefined, stageAnchor)).toEqual(local);
});

it('shares stage textures without changing the engine paint', () => {
  const materials = {
    timber: {} as Texture,
    iron: {} as Texture,
    stone: {} as Texture,
  };
  const locomotive = locomotiveMaterials({}, materials);
  const active = workshopMaterials(locomotive);
  expect(active.timber).toBe(materials.timber);
  expect(active.iron).toBe(materials.iron);
  expect(active.stone).toBe(materials.stone);
  expect(active.locomotivePaint).toBeUndefined();
  expect(locomotive.iron).toBeUndefined();
});
