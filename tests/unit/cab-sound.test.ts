import { describe, it, expect } from 'vitest';
import {
  cabChanges,
  cabFrame,
  cabMix,
  type CabFrame,
} from '../../src/ui/sound/cab-hearing';
import { cabEars, placeSound } from '../../src/ui/sound/sound-ears';
import { levels } from '../../src/test-levels/levels/hoerprobe-fuehrerstand';
import type { CabLook } from '../../src/rendering/world-view-types';

const look: CabLook = { yaw: 0, pitch: 0, side: 0 };
const frame: CabFrame = {
  time: 30,
  locomotiveId: 'L',
  direction: 45,
  throttle: 0,
  brake: 0,
  locoBrake: 0,
  fuel: 300.01,
  speed: 5,
  model: 't3',
};

describe('Führerstand hören', () => {
  it('spielt jede Änderung einmal und holt nach Pausen nichts nach', () => {
    const next = {
      ...frame,
      direction: 46,
      throttle: 20,
      brake: 10,
      locoBrake: 15,
      fuel: 299.99,
      time: 30.4,
    };
    expect(cabChanges(frame, next)).toEqual([
      'notch',
      'regulator',
      'brakeValve',
      'stoke',
    ]);
    expect(cabChanges(next, next)).toEqual([]);
    expect(cabChanges(undefined, next)).toEqual([]);
    expect(cabChanges(frame, { ...next, time: 45 })).toEqual([]);
    expect(cabChanges(frame, { ...next, locomotiveId: 'M' })).toEqual([]);
    expect(cabChanges(frame, { ...frame, fuel: 305 })).toEqual([]);
  });
  it('unterscheidet Stillstand, Fahrt, Feuerbüchse und Seitenfenster', () => {
    const idle = cabMix({ ...frame, speed: 0 }, look, false);
    const moving = cabMix(frame, look, false);
    const window = cabMix(frame, { ...look, side: 1 }, false);
    expect(idle.wind.gain).toBe(0);
    expect(idle.fittings.gain).toBe(0);
    expect(moving.fittings.gain).toBeGreaterThan(0);
    expect(moving.wind.gain).toBeLessThan(window.wind.gain);
    expect(
      cabMix(frame, { ...look, seat: 'firebox' }, false).fire.gain,
    ).toBeGreaterThan(idle.fire.gain);
    expect(cabMix(frame, look, true).fire.gain).toBeGreaterThan(idle.fire.gain);
    expect(
      cabMix({ ...frame, model: 't161' }, look, false).fittings.rate,
    ).toBeLessThan(moving.fittings.rate);
  });
  it('dämpft Außengeräusche im Inneren bei gleicher Richtung', () => {
    const eye = { x: 0, y: 0, angle: 0 };
    const source = { x: 10, y: 15 };
    const inside = placeSound(cabEars(eye, 0), source);
    const outside = placeSound(cabEars(eye, 0, true), source);
    expect(inside.pan).toEqual(outside.pan);
    expect(inside.gain).toBeLessThan(outside.gain);
    expect(inside.cutoff).toBeLessThan(outside.cutoff);
  });
  it.each(levels())(
    'öffnet $id pausiert mit übernommener Lok',
    ({ id, build }) => {
      const state = build();
      expect(cabFrame(state)).toBeUndefined();
      state.paused = false;
      const current = cabFrame(state)!;
      expect(current.speed > 0).toBe(id.endsWith('-fahrt'));
      expect(id).toContain(current.model);
    },
  );
});
