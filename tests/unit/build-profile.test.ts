import { expect, it } from 'vitest';
import {
  buildProfile,
  firstFrameSection,
  mapReady,
  recordDuration,
  publishBuildProfile,
  startBuildProfile,
  timed,
} from '../../src/rendering/build-profile';

it('sammelt die Aufbauzeit je Bereich und veröffentlicht sie am Element', () => {
  startBuildProfile();
  expect(timed('a', () => 7)).toBe(7);
  timed('a', () => undefined);
  timed('b', () => undefined);
  expect(Object.keys(buildProfile())).toEqual(['a', 'b']);
  const element = { dataset: {} as DOMStringMap } as HTMLElement;
  publishBuildProfile(element, 'total');
  const profile = JSON.parse(element.dataset.buildProfile!);
  expect(profile.total).toBeGreaterThanOrEqual(profile.a);
});

it('misst auch bei einem Fehler im Bereich weiter', () => {
  startBuildProfile();
  expect(() =>
    timed('kaputt', () => {
      throw Error('x');
    }),
  ).toThrow('x');
  expect(buildProfile()).toHaveProperty('kaputt');
});

it('behält die Dauer des ersten Bilds beim Nachladen bei', () => {
  startBuildProfile();
  const element = { dataset: {} as DOMStringMap } as HTMLElement;
  firstFrameSection('vehicles', () => 42);
  publishBuildProfile(element, 'total');
  const before = buildProfile();
  expect(mapReady()).toBe(false);
  publishBuildProfile(element, 'ready');
  expect(mapReady()).toBe(true);
  expect(firstFrameSection('vehicles', () => 43)).toBe(43);
  recordDuration('workerHouses', 2);
  recordDuration('workerHouses', 3);
  publishBuildProfile(element, 'complete');
  const after = JSON.parse(element.dataset.buildProfile!);
  expect(after).toMatchObject({ ...before, workerHouses: 5 });
  expect(after.ready).toBeGreaterThanOrEqual(after.total);
  expect(after.complete).toBeGreaterThanOrEqual(after.ready);
  startBuildProfile();
  expect(mapReady()).toBe(false);
});
