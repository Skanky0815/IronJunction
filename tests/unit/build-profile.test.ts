import { expect, it } from 'vitest';
import {
  buildProfile,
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
